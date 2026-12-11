// Contrat de l'API : types des DTO (miroir du backend Spring Boot) et interface `Api`
// implémentée à la fois par le client HTTP réel (httpApi) et par le bouchon (mocks/api).

export type Role = 'ADMIN' | 'USER'

export interface UserDto {
  id: string
  email: string
  displayName: string
  role: Role
  enabled: boolean
  createdAt: string
  updatedAt: string
}

export interface UserSummary {
  id: string
  displayName: string
}

export interface CreateUserRequest {
  email: string
  password: string
  displayName: string
  role: Role
}

export interface UpdateUserRequest {
  email: string
  displayName: string
  role: Role
  enabled: boolean
}

export interface TokenResponse {
  accessToken: string
  refreshToken: string
  /** Durée de vie du jeton d'accès, en secondes. */
  expiresIn: number
  user: UserDto
}

/** Format d'erreur unique de l'API. `status` vaut 0 quand le serveur est injoignable. */
export interface ApiError {
  timestamp: string
  status: number
  code: string
  message: string
  path: string
  fields?: Record<string, string>
}

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface DemoAccount {
  email: string
  password: string
  displayName: string
  role: Role
  note?: string
}

export type TripStatus = 'ACTIVE' | 'CANCELLED'

export interface TripRequest {
  from: string
  to: string
  departureAt: string
  seats: number
  comment?: string | null
}

export interface TripDto {
  id: string
  driver: UserSummary
  from: string
  to: string
  departureAt: string
  seats: number
  remainingSeats: number
  comment: string | null
  status: TripStatus
  past: boolean
  booked: boolean
  isDriver: boolean
  passengers: UserSummary[] | null
}

export interface Api {
  login(email: string, password: string): Promise<TokenResponse>
  /** Échange le jeton de rafraîchissement stocké contre un nouveau couple de jetons. */
  refreshSession(): Promise<TokenResponse>
  me(): Promise<UserDto>
  logout(): void
  /** Comptes de démonstration (bouchon uniquement) ; liste vide avec le vrai backend. */
  demoAccounts(): DemoAccount[]

  createTrip(req: TripRequest): Promise<TripDto>
  searchTrips(from: string, to: string, date: string, page: number, size: number): Promise<Page<TripDto>>
  getTrip(id: string): Promise<TripDto>
  updateTrip(id: string, req: TripRequest): Promise<TripDto>
  cancelTrip(id: string): Promise<TripDto>
  book(id: string): Promise<TripDto>
  cancelBooking(id: string): Promise<TripDto>
  myTrips(role: 'driver' | 'passenger'): Promise<TripDto[]>
  adminTrips(month: string): Promise<TripDto[]>

  listUsers(search: string, page: number, size: number): Promise<Page<UserDto>>
  getUser(id: string): Promise<UserDto>
  createUser(req: CreateUserRequest): Promise<UserDto>
  updateUser(id: string, req: UpdateUserRequest): Promise<UserDto>
  deleteUser(id: string): Promise<void>
}
