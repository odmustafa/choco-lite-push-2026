export { }

// Create a type for the roles
export type Roles = 'admin' | 'crew' | 'artist' | 'vendor' | 'attendee' | 'user';

declare global {
    interface CustomJwtSessionClaims {
        metadata: {
            role?: Roles
        }
    }
}