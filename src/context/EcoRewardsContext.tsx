import {request} from '../services/api'
import {useAuth} from './AuthContext'
import React, { createContext, useContext, useState, useEffect } from 'react';
import { triggerConfetti } from '../utils/confetti';

export type EcoTier = 'Sapling' | 'Sprout' | 'Tree' | 'Forest Guardian';

export interface EcoActivity {
  id: string;
  action: string;
  points: number;
  carbonSavedKg: number;
  timestamp: string;
  category: 'stay' | 'transport' | 'guide' | 'checklist' | 'bonus' | 'review';
}

export interface RedeemedReward {
  id: string;
  rewardId: string;
  title: string;
  code: string;
  cost: number;
  redeemedAt: string;
  content?: string;
  claimedAt?: string;
}

interface EcoRewardsContextType {
  points: number;
  lifetimePoints: number;
  tier: EcoTier;
  nextTier: EcoTier | null;
  nextTierThreshold: number;
  tierProgressPercent: number;
  carbonSavedKg: number;
  streak: number;
  activities: EcoActivity[];
  redeemedRewards: RedeemedReward[];
  recentEarnedToast: { points: number; reason: string } | null;
  levelUpModalData: { newTier: EcoTier; rewardName: string } | null;
  earnPoints: (amount: number, reason: string, category?: EcoActivity['category'], carbonKg?: number) => void;
  redeemReward: (rewardId: string, cost: number, title: string) => Promise<{ success: boolean; code?: string; message?: string }>;
  notice: string;
  dismissLevelUpModal: () => void;
  dismissToast: () => void;
}

const TIER_THRESHOLDS = {
  'Sapling': 0,
  'Sprout': 300,
  'Tree': 1000,
  'Forest Guardian': 3000
};

const getTierFromPoints = (pts: number): EcoTier => {
  if (pts >= 3000) return 'Forest Guardian';
  if (pts >= 1000) return 'Tree';
  if (pts >= 300) return 'Sprout';
  return 'Sapling';
};

const getNextTier = (tier: EcoTier): { next: EcoTier | null; threshold: number } => {
  if (tier === 'Sapling') return { next: 'Sprout', threshold: 300 };
  if (tier === 'Sprout') return { next: 'Tree', threshold: 1000 };
  if (tier === 'Tree') return { next: 'Forest Guardian', threshold: 3000 };
  return { next: null, threshold: 3000 };
};

const EcoRewardsContext = createContext<EcoRewardsContextType | undefined>(undefined);

export const EcoRewardsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {user,loading}=useAuth()
  const [recentEarnedToast,setRecentEarnedToast]=useState<{points:number;reason:string}|null>(null)
  const [levelUpModalData,setLevelUpModalData]=useState<{newTier:EcoTier;rewardName:string}|null>(null)
  const [notice,setNotice]=useState('')
  const empty={points:0,lifetimePoints:0,streak:0,activities:[] as EcoActivity[],redeemedRewards:[] as RedeemedReward[]}
  const [wallet,setWallet]=useState(empty)
  const {points,lifetimePoints,streak,activities,redeemedRewards}=wallet
  const epoch=React.useRef(0),busy=React.useRef(false)
  useEffect(()=>{
    setWallet(empty)
    setRecentEarnedToast(null)
    setLevelUpModalData(null)
    setNotice('')
    const load=()=>{
      if(loading||busy.current)return
      const id=++epoch.current
      request('/eco/sync','POST',{}).then(data=>{if(id===epoch.current){setWallet(data);setNotice('')}})
        .catch(e=>{if(id===epoch.current)setNotice(e.message)})
    }
    load()
    window.addEventListener('focus',load)
    return ()=>{epoch.current++;busy.current=false;window.removeEventListener('focus',load)}
  },[user?.id,loading])
  useEffect(()=>{
    if(!recentEarnedToast)return
    const timer=setTimeout(()=>setRecentEarnedToast(null),4500)
    return ()=>clearTimeout(timer)
  },[recentEarnedToast])

  const tier = getTierFromPoints(lifetimePoints);
  const { next: nextTier, threshold: nextTierThreshold } = getNextTier(tier);
  const prevTierThreshold = TIER_THRESHOLDS[tier];
  
  const tierProgressPercent = nextTier
    ? Math.min(100, Math.max(0, Math.round(((lifetimePoints - prevTierThreshold) / (nextTierThreshold - prevTierThreshold)) * 100)))
    : 100;

  const carbonSavedKg=Math.round(activities.reduce((n,a)=>n+a.carbonSavedKg,0)*10)/10
  async function change(path:string,body:unknown){
    if(busy.current||loading)throw Error('Please wait for your balance.')
    const id=++epoch.current
    busy.current=true
    setNotice('')
    try{
      const data=await request<typeof wallet>(path,'POST',body)
      if(id!==epoch.current)return
      setWallet(data)
      return data
    }finally{if(id===epoch.current)busy.current=false}
  }
  const earnPoints=async(_amount:number,_reason:string,category:EcoActivity['category']='bonus')=>{
    try{
      const updated=await change('/eco/earn',{category})
      if(!updated)return
      const [entry]=updated.activities
      triggerConfetti({count:45,originY:0.7})
      setRecentEarnedToast({points:entry.points,reason:entry.action})
      const newTier=getTierFromPoints(updated.lifetimePoints)
      if(newTier!==tier)setLevelUpModalData({newTier,rewardName:newTier+' Tier Badge'})
    }catch(e){setNotice(e.message)}
  }
  const redeemReward=async(rewardId:string)=>{
    try{
      const updated=await change('/eco/redeem',{rewardId})
      if(!updated)return {success:false}
      triggerConfetti({count:35,originY:0.6})
      const [voucher]=updated.redeemedRewards
      return {success:true,code:voucher.code,message:'Redeemed '+voucher.title}
    }catch(e){return {success:false,message:e.message}}
  }
  const dismissLevelUpModal = () => setLevelUpModalData(null);
  const dismissToast = () => setRecentEarnedToast(null);

  return (
    <EcoRewardsContext.Provider
      value={{
        notice,points,
        lifetimePoints,
        tier,
        nextTier,
        nextTierThreshold,
        tierProgressPercent,
        carbonSavedKg,
        streak,
        activities,
        redeemedRewards,
        recentEarnedToast,
        levelUpModalData,
        earnPoints,
        redeemReward,
        dismissLevelUpModal,
        dismissToast
      }}
    >
      {children}
    </EcoRewardsContext.Provider>
  );
};

export const useEcoRewards = () => {
  const context = useContext(EcoRewardsContext);
  if (!context) {
    throw new Error('useEcoRewards must be used within an EcoRewardsProvider');
  }
  return context;
};
