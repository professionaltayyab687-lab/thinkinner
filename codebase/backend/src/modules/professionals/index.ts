export {
  meAvailabilityRouter,
  meProfessionalProfileRouter,
  professionalsAdminRouter,
  professionalsRouter,
} from './professionals.routes.js';
export { getOwnProfile, getProfessional, getProfessionalRefs } from './professionals.service.js';
export type {
  ProfessionalDetail,
  ProfessionalProfile,
  ProfessionalRef,
  ProfessionalSummary,
  PublicSlot,
  Slot,
  SlotStatus,
} from './professionals.types.js';
