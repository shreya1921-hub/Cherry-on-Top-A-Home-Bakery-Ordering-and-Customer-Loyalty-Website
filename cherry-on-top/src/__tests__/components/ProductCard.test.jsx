import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ProductCard from '../../components/ProductCard.jsx'

const product = {
  id: 7, name: 'Fudge Brownie', category: 'Brownies', eggless: false, flavours: ['Chocolate'], description: '',
  sizes: [{ label: 'Box of 8', price: 520 }, { label: 'Box of 4', price: 280 }],
}
const renderCard = (p = product) => render(<MemoryRouter><ProductCard product={p} /></MemoryRouter>)

describe('ProductCard', () => {
  it('shows the name, category and the LOWEST price', () => {
    renderCard()
    expect(screen.getByRole('heading', { name: 'Fudge Brownie' })).toBeInTheDocument()
    expect(screen.getByText('Brownies')).toBeInTheDocument()
    expect(screen.getByText('From ₹280')).toBeInTheDocument()
  })
  it('links to the product page', () => {
    renderCard()
    screen.getAllByRole('link').forEach((a) => expect(a).toHaveAttribute('href', '/menu/7'))
  })
  it('mentions eggless only when it is available', () => {
    renderCard({ ...product, eggless: true })
    expect(screen.getByText(/Eggless available/)).toBeInTheDocument()
  })
  it('does not mention eggless otherwise', () => {
    renderCard()
    expect(screen.queryByText(/Eggless available/)).not.toBeInTheDocument()
  })
  it('draws a picture even without a photo', () => {
    renderCard()
    expect(screen.getByRole('img', { name: 'Fudge Brownie' })).toBeInTheDocument()
  })
  it('uses the real photo when the product has one', () => {
    renderCard({ ...product, image: '/images/products/brownie.jpg' })
    expect(screen.getByRole('img', { name: 'Fudge Brownie' })).toHaveAttribute('src', '/images/products/brownie.jpg')
  })
})
