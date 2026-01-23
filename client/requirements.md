## Packages
framer-motion | Page transitions and animations
react-player | For embedding videos (fallback if Loom embed needs specific handling)
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility for merging Tailwind classes safely
lucide-react | Icons (already in base, but ensuring availability)

## Notes
Loom videos will be embedded using iframe or react-player if direct URL is provided.
Authentication uses the pre-configured Replit Auth hook `useAuth`.
Routes are defined in `shared/routes.ts` and must be strictly followed.
