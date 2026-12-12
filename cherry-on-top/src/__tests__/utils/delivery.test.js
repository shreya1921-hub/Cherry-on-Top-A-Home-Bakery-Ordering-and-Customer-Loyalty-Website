import { parseLatLng, straightKm, deliveryCharge, roundKm } from '../../utils/delivery.js'

describe('parseLatLng (reads a pasted Google Maps location)', () => {
  it('reads plain coordinates', () => {
    expect(parseLatLng('29.9695, 76.5832')).toEqual({ lat: 29.9695, lng: 76.5832 })
    expect(parseLatLng('29.9695 76.5832')).toEqual({ lat: 29.9695, lng: 76.5832 })
    expect(parseLatLng('(29.9695, 76.5832)')).toEqual({ lat: 29.9695, lng: 76.5832 })
  })
  it('reads a long Google Maps link', () => {
    expect(parseLatLng('https://www.google.com/maps/place/Pehowa/@29.9786,76.5815,17z/data=!3m1')).toEqual({ lat: 29.9786, lng: 76.5815 })
    expect(parseLatLng('https://www.google.com/maps?q=29.9695,76.5832')).toEqual({ lat: 29.9695, lng: 76.5832 })
    expect(parseLatLng('https://maps.google.com/x/data=!3d29.9695!4d76.5832')).toEqual({ lat: 29.9695, lng: 76.5832 })
  })
  it('cannot read short links or random text', () => {
    expect(parseLatLng('https://maps.app.goo.gl/AbCdEf123')).toBeNull()
    expect(parseLatLng('hello')).toBeNull()
    expect(parseLatLng('')).toBeNull()
    expect(parseLatLng(null)).toBeNull()
  })
  it('rejects impossible coordinates', () => {
    expect(parseLatLng('95.5, 76.5')).toBeNull()
  })
})

describe('distance and charge', () => {
  it('same place is 0 km', () => {
    expect(straightKm({ lat: 29.97, lng: 76.58 }, { lat: 29.97, lng: 76.58 })).toBe(0)
  })
  it('one degree of longitude on the equator is about 111 km', () => {
    expect(straightKm({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBeCloseTo(111.19, 1)
  })
  it('rounds to one decimal', () => {
    expect(roundKm(4.2467)).toBe(4.2)
  })
  it('charge is distance x rate per km', () => {
    expect(deliveryCharge(4.2, 80)).toBe(336)
    expect(deliveryCharge(0, 80)).toBe(0)
    expect(deliveryCharge(5, 80)).toBe(400)
  })
})
