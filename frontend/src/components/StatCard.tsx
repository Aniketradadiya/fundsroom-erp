import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  colorGradient: string;
  alert?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  colorGradient,
  alert = false
}) => {
  return (
    <div className="glass-card" style={{
      position: 'relative',
      overflow: 'hidden',
      borderColor: alert ? 'rgba(244, 63, 94, 0.4)' : 'var(--border-color)'
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {title}
          </span>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.35rem', color: alert ? '#fb7185' : 'var(--text-primary)' }}>
            {value}
          </h2>
          {subtitle && (
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
              {subtitle}
            </p>
          )}
        </div>

        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          background: colorGradient,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          boxShadow: 'var(--shadow-glow)'
        }}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
