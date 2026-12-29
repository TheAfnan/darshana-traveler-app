import {DESTINATIONS} from '../data/destinations'
import {festivalsData,historicalPlaces} from '../data/discoveryCollections'
import {INDIAN_CITIES} from '../types/greenRoute'

export const cityPoints=INDIAN_CITIES.map(({name,state,coordinates})=>({name,state,...coordinates}))
export const places=DESTINATIONS.map(({id,title,state,description,tags,bestTime,pricePerDay})=>({
  id,title,state,description,tags,bestTime,pricePerDay
}))
export const attractions=[...festivalsData,...historicalPlaces].map(({name,month,location,desc,description})=>({
  name,month,location,summary:desc||description
}))
