import image from "../../assets/images/hero-700.webp";

export default function AuthLayout({ title, lead, children }) {
  return (
    <main className="auth">
      <div className="auth__card">
        <div className="auth__art">
          <img src={image} alt="" />
        </div>
        <div className="auth__form">
          <h1>{title}</h1>
          <p className="muted">{lead}</p>
          {children}
        </div>
      </div>
    </main>
  );
}
