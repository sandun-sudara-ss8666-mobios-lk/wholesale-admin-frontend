import PropTypes from 'prop-types';
import PlanOfferCard from './PlanOfferCard';
export default function BundleCard({ pkg, onAssign }) { return <PlanOfferCard pkg={pkg} kind="bundle" onAssign={onAssign} />; }
BundleCard.propTypes = { pkg: PropTypes.object.isRequired, onAssign: PropTypes.func };
