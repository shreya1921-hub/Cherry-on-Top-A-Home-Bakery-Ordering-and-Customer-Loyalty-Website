import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ReviewCard from '../../components/ReviewCard.jsx'
import Stars from '../../components/Stars.jsx'

describe('Stars', () => {
  it('describes the rating for screen readers', () => {
    render(<Stars value={4} />)
    expect(screen.getByRole('img', { name: '4 out of 5 stars' })).toHaveTextContent('★★★★☆')
  })
})

describe('ReviewCard', () => {
  const real = { id: 'f1', name: 'Riya S.', rating: 5, text: 'Fresh and soft cake!', verified: true, photos: ['data:image/jpeg;base64,AAAA'] }
  const sample = { id: 's1', name: 'Anjali S.', rating: 4, text: 'Lovely brownies.', source: 'Google review' }

  it('marks real feedback as a verified order', () => {
    render(<ReviewCard review={real} />)
    expect(screen.getByText('Verified order ✓')).toBeInTheDocument()
    expect(screen.getByText('Fresh and soft cake!')).toBeInTheDocument()
  })
  it('marks sample reviews as samples, with their source', () => {
    render(<ReviewCard review={sample} />)
    expect(screen.getByText('Sample · Google review')).toBeInTheDocument()
    expect(screen.queryByText(/Verified order/)).not.toBeInTheDocument()
  })
  it('opens a customer photo when it is clicked', async () => {
    const onPhoto = jest.fn()
    render(<ReviewCard review={real} onPhoto={onPhoto} />)
    await userEvent.click(screen.getByRole('button', { name: 'View photo' }))
    expect(onPhoto).toHaveBeenCalledWith('data:image/jpeg;base64,AAAA')
  })
})
