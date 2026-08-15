export type Bead = {
  id: string
  name: string
  size: string
  price: number
  effect: string
  color: string
  material: string
  category: string
  imageUrl: string
  dragGradient?: string
}

export type Design = {
  id: string
  title: string
  beadIds: string[]
  totalPrice: number
  beadCount: number
  estimatedLength: string
  createdAt: string
  shareToken: string
}
