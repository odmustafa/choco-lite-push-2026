export type RoleString = "user" | "attendee" | "artist" | "vendor" | "crew" | "admin" | "staff";

// Level mapping per requirements
// L0: Visitor (not signed in)
// L1: User (signed in)
// L2: Attendee (Eventbrite-linked with ticket history)
// L3: Artist or Vendor (approved application)
// L4: Crew (limited admin)
// L5: Admin (full)
export enum RoleLevel {
  Visitor = 0,
  User = 1,
  Attendee = 2,
  ArtistOrVendor = 3,
  Crew = 4,
  Admin = 5,
}

export function levelFromConvexRole(role?: RoleString | null): RoleLevel {
  switch (role) {
    case "admin":
      return RoleLevel.Admin;
    case "crew":
    case "staff":
      return RoleLevel.Crew;
    case "artist":
    case "vendor":
      return RoleLevel.ArtistOrVendor;
    case "attendee":
      return RoleLevel.Attendee;
    case "user":
      return RoleLevel.User;
    default:
      return RoleLevel.Visitor;
  }
}

export function isAtLeast(current: RoleLevel, required: RoleLevel) {
  return current >= required;
}

export function canDowngrade(current: RoleLevel, target: RoleLevel) {
  // Non‑downgrade rule: disallow decreasing levels
  return target >= current;
}

