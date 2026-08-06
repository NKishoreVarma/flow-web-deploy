// Slow-drifting gradient-mesh atmosphere that sits behind a particle field.
// Pure CSS (GPU-composited transforms) — cheap, and it stays soft/low-contrast.
export default function FieldMesh() {
  return (
    <div className="field-mesh" aria-hidden>
      <span className="mesh-blob mesh-a" />
      <span className="mesh-blob mesh-b" />
      <span className="mesh-blob mesh-c" />
      <span className="mesh-blob mesh-d" />
    </div>
  );
}
