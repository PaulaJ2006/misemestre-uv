const NIVELES = {
  verde: { etiqueta: 'Riesgo bajo', fondo: '#2e9e4f' },
  amarillo: { etiqueta: 'Riesgo medio', fondo: '#e0b000' },
  rojo: { etiqueta: 'Riesgo alto', fondo: '#d32f2f' },
};

export default function TrafficLight({ color }) {
  const nivel = NIVELES[color] ?? NIVELES.rojo;

  return (
    <span
      className={`traffic-light traffic-light--${color}`}
      role="img"
      aria-label={nivel.etiqueta}
      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
    >
      <span
        aria-hidden="true"
        style={{
          display: 'inline-block',
          width: '1rem',
          height: '1rem',
          borderRadius: '50%',
          backgroundColor: nivel.fondo,
        }}
      />
      <span>{nivel.etiqueta}</span>
    </span>
  );
}
