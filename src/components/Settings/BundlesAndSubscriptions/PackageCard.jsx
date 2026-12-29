import PropTypes from 'prop-types';
import PlanOfferCard from './PlanOfferCard';
export default function PackageCard({ pkg, onAssign }) { return <PlanOfferCard pkg={pkg} kind="subscription" onAssign={onAssign} />; }
PackageCard.propTypes = { pkg: PropTypes.object.isRequired, onAssign: PropTypes.func };
