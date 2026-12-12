import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Modal from '../../components/Modal.jsx'

describe('Modal', () => {
  it('shows nothing when closed', () => {
    render(<Modal open={false} onClose={() => {}} title="Hello">Body</Modal>)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
  it('shows an accessible dialog with the title and content when open', () => {
    render(<Modal open onClose={() => {}} title="Lucky draw">Spin now</Modal>)
    const dialog = screen.getByRole('dialog', { name: 'Lucky draw' })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByText('Spin now')).toBeInTheDocument()
  })
  it('closes with the Escape key', async () => {
    const onClose = jest.fn()
    render(<Modal open onClose={onClose} title="T">x</Modal>)
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
  it('closes with the X button', async () => {
    const onClose = jest.fn()
    render(<Modal open onClose={onClose} title="T">x</Modal>)
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalled()
  })
  it('closes when the dark area outside is clicked, but not when the content is clicked', async () => {
    const onClose = jest.fn()
    render(<Modal open onClose={onClose} title="T">inside</Modal>)
    await userEvent.click(screen.getByText('inside'))
    expect(onClose).not.toHaveBeenCalled()
    await userEvent.click(document.querySelector('.modal-backdrop'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
  it('stops the page behind from scrolling and restores it on close', () => {
    const { unmount } = render(<Modal open onClose={() => {}} title="T">x</Modal>)
    expect(document.body.style.overflow).toBe('hidden')
    unmount()
    expect(document.body.style.overflow).toBe('')
  })
})
