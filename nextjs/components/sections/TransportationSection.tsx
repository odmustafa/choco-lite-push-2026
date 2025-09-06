import { TruckIcon } from '@heroicons/react/24/outline';

export default function TransportationSection() {
  return (
    <section className="transportation">
      <h2>
        <TruckIcon className="section-icon" />
        Getting There
      </h2>
      <div className="transport-grid">
        <div className="transport-option bwhc-card">
          <h3>Driving</h3>
          <p>Parking is available at the venue. We recommend arriving early as spaces are limited.</p>
        </div>

        <div className="transport-option bwhc-card">
          <h3>Rideshare</h3>
          <p>
            Uber and Lyft are recommended for convenience. The venue is easily accessible for pickup and drop-off.
          </p>
        </div>

        <div className="transport-option bwhc-card">
          <h3>Public Transit</h3>
          <p>Check local Dallas transit options for routes to the venue area.</p>
        </div>
      </div>
    </section>
  );
}
