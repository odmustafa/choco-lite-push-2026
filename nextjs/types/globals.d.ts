export { }

// Create a type for the roles
export type Roles = 'admin' | 'staff' | 'crew' | 'artist' | 'vendor' | 'attendee' | 'user';

declare global {
    interface CustomJwtSessionClaims {
        metadata: {
            role?: Roles
        }
    }
}