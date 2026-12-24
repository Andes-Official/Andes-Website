import TierMembershipCard, { TierBadge } from './TierMembershipCard';

export const EmployeeBenefitBadge = ({ label = 'Employee Benefit', className = '' }) => (
  <TierBadge
    activeSub={{ active: true, unlimited: true, employeeBenefit: true, tier: 'employee', label }}
    className={className}
  />
);

export default TierMembershipCard;
