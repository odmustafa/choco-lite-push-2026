import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

export default function ImportantNotesSection() {
  return (
    <section className="important-notes">
      <h2>
        <ExclamationTriangleIcon className="section-icon" />
        Important Information
      </h2>
      <div className="notes-grid">
        <div className="note-card bwhc-card">
          <h3>ID Required</h3>
          <p>This is a 21+ event. Valid government-issued photo ID is required for entry. No exceptions.</p>
        </div>

        <div className="note-card bwhc-card">
          <h3>No Re-entry</h3>
          <p>Once you leave the venue, re-entry is not permitted. Please plan accordingly.</p>
        </div>

        <div className="note-card bwhc-card">
          <h3>Capacity Limited</h3>
          <p>This is an intimate event with limited capacity. Advance ticket purchase is strongly recommended.</p>
        </div>

        <div className="note-card bwhc-card">
          <h3>Dress Code</h3>
          <p>
            Come as you are! We encourage creative expression and comfortable attire for an evening of art and music.
          </p>
        </div>
      </div>
    </section>
  );
}
