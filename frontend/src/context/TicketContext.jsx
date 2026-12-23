import { createContext, useContext, useEffect, useState } from 'react'
import { INITIAL_TICKETS } from '../data/mockData'

const TicketContext = createContext(null)
const STORAGE_KEY = 'helpdesk_tickets'

export function TicketProvider({ children }) {
  const [tickets, setTickets] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : INITIAL_TICKETS
    } catch {
      return INITIAL_TICKETS
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets))
  }, [tickets])

  const createTicket = ({ title, description, category, priority }, user) => {
    const nextId = tickets.length ? Math.max(...tickets.map((t) => t.id)) + 1 : 101
    const now = new Date().toISOString()

    const newTicket = {
      id: nextId,
      ticketNumber: `TKT-2026-${String(nextId - 100).padStart(3, '0')}`,
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      status: 'Open',
      createdBy: { id: user.id, name: user.name, department: user.department },
      assignedTo: null,
      createdAt: now,
      updatedAt: now,
      comments: [],
    }

    setTickets((prev) => [newTicket, ...prev])
    return newTicket
  }

  const updateTicketStatus = (ticketId, status) => {
    const now = new Date().toISOString()
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status, updatedAt: now } : t)),
    )
  }

  const assignTicket = (ticketId, assignee) => {
    const now = new Date().toISOString()
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, assignedTo: assignee, updatedAt: now } : t)),
    )
  }

  const addComment = (ticketId, message, user) => {
    const now = new Date().toISOString()
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t
        const nextCommentId = t.comments.length
          ? Math.max(...t.comments.map((c) => c.id)) + 1
          : 1
        return {
          ...t,
          updatedAt: now,
          comments: [
            ...t.comments,
            {
              id: nextCommentId,
              authorName: user.name,
              authorRole: user.role,
              message: message.trim(),
              createdAt: now,
            },
          ],
        }
      }),
    )
  }

  return (
    <TicketContext.Provider
      value={{ tickets, createTicket, updateTicketStatus, assignTicket, addComment }}
    >
      {children}
    </TicketContext.Provider>
  )
}

export function useTickets() {
  return useContext(TicketContext)
}