'use client';

interface ApplicationCardProps {
  title: string;
  emoji: string;
  description: string;
  benefits: string[];
  buttonText: string;
  emailSubject: string;
  emailBody: string;
}

function ApplicationCard({
  title,
  emoji,
  description,
  benefits,
  buttonText,
  emailSubject,
  emailBody
}: ApplicationCardProps) {
  const openCompose = () => {
    const mailtoUrl = `mailto:artists@chocolateandartshow.com?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
    window.location.href = mailtoUrl;
  };

  return (
    <article className="application-card city-card">
      <div className="city-card__header">
        <h2 className="city-card__title">{emoji} {title}</h2>
      </div>
      <div className="city-card__details">
        <div className="city-card__detail">{description}</div>
        <ul>
          {benefits.map((benefit, index) => (
            <li key={index}>{benefit}</li>
          ))}
        </ul>
      </div>
      <div className="city-card__actions">
        <button className="btn btn-primary" onClick={openCompose}>
          {buttonText}
        </button>
      </div>
    </article>
  );
}

export default function ApplicationGrid() {
  const applications = [
    {
      title: 'Visual Artists',
      emoji: '🎨',
      description: 'Showcase your paintings, sculptures, digital art, or mixed media pieces in our curated gallery space.',
      benefits: [
        'Prime gallery wall space',
        'Professional lighting',
        'Direct sales opportunities',
        'Artist meet & greet sessions',
        'Social media promotion'
      ],
      buttonText: 'Apply to Exhibit',
      emailSubject: 'Visual Artist Application - Dallas 2025',
      emailBody: `Hi! I would like to apply to showcase my visual art at Chocolate & Art Show Dallas.

Artist Name:
Art Medium/Style:
Website/Portfolio:
Instagram:
Brief Description of Work:

I understand this is a 21+ event and I am available September 18-19, 2025.

Thank you!`
    },
    {
      title: 'Body Artists',
      emoji: '✨',
      description: 'Create live body art and interactive painting experiences for our guests throughout the evening.',
      benefits: [
        'Live painting sessions',
        'Interactive guest experiences',
        'Professional setup provided',
        'Materials and supplies included',
        'Performance compensation'
      ],
      buttonText: 'Apply to Perform',
      emailSubject: 'Body Artist Application - Dallas 2025',
      emailBody: `Hi! I would like to apply to perform body art at Chocolate & Art Show Dallas.

Artist Name:
Experience with Body Art:
Website/Portfolio:
Instagram:
Brief Description of Performance Style:

I understand this is a 21+ event and I am available September 18-19, 2025.

Thank you!`
    },
    {
      title: 'Live Painters',
      emoji: '🖌️',
      description: 'Paint live during the event, creating art in real-time while guests watch your creative process unfold.',
      benefits: [
        'Dedicated painting station',
        'Easel and basic supplies provided',
        'Audience interaction encouraged',
        'Finished pieces available for sale',
        'Artist spotlight features'
      ],
      buttonText: 'Apply to Paint Live',
      emailSubject: 'Live Painter Application - Dallas 2025',
      emailBody: `Hi! I would like to apply to paint live at Chocolate & Art Show Dallas.

Artist Name:
Painting Style/Medium:
Website/Portfolio:
Instagram:
Experience with Live Painting:

I understand this is a 21+ event and I am available September 18-19, 2025.

Thank you!`
    },
    {
      title: 'Performance Artists',
      emoji: '🎭',
      description: 'Bring interactive performances, installations, or unique artistic experiences to our immersive environment.',
      benefits: [
        'Flexible performance space',
        'Technical support available',
        'Multiple performance slots',
        'Creative freedom encouraged',
        'Professional documentation'
      ],
      buttonText: 'Apply to Perform',
      emailSubject: 'Performance Artist Application - Dallas 2025',
      emailBody: `Hi! I would like to apply to perform at Chocolate & Art Show Dallas.

Artist/Group Name:
Type of Performance:
Website/Portfolio:
Instagram:
Technical Requirements:
Performance Duration:

I understand this is a 21+ event and I am available September 18-19, 2025.

Thank you!`
    }
  ];

  return (
    <section className="application-grid">
      {applications.map((app, index) => (
        <ApplicationCard key={index} {...app} />
      ))}
    </section>
  );
}
