import {DESTINATIONS} from '../data/destinations'
import {festivalsData,historicalPlaces,type DiscoveryItem} from '../data/discoveryCollections'
import {INDIAN_CITIES} from '../types/greenRoute'

export const cityPoints=INDIAN_CITIES.map(({name,state,coordinates})=>({name,state,...coordinates}))
export const places=DESTINATIONS.map(({id,title,state,description,tags,bestTime,pricePerDay})=>({
  id,title,state,description,tags,bestTime,pricePerDay
}))
// Source: https://salarjungmuseum.in/collection-gallery/european-clock-gallery/
const museums:DiscoveryItem[]=[{
  name:'Salar Jung Museum',location:'Hyderabad, Telangana',
  description:'The European Clock Gallery displays a British bracket clock. A miniature figure emerges from a doorway, strikes a gong on the hour and retreats inside.'
}]
export const attractions=[...festivalsData,...historicalPlaces,...museums].map(({name,month,location,desc,description})=>({
  name,month,location,summary:desc||description
}))
