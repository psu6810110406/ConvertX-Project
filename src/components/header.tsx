const headerStyles = `
  .cx-header {
    width: 100%;
    background-color: #ffffff;
    border-bottom: 1px solid #e5e7eb;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    box-sizing: border-box;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  .cx-nav {
    max-width: 1024px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 14px 24px;
    box-sizing: border-box;
  }
  .cx-brand-list,
  .cx-nav-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    align-items: center;
  }
  .cx-nav-list {
    gap: 8px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }
  .cx-brand-link {
    display: inline-flex;
    align-items: center;
    text-decoration: none;
    color: #111827;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.02em;
    transition: color 0.15s ease;
  }
  .cx-brand-link:hover {
    color: #2563eb;
  }
  .cx-nav-link {
    display: inline-flex;
    align-items: center;
    padding: 9px 15px;
    border-radius: 6px;
    font-size: 15px;
    font-weight: 500;
    color: #4b5563;
    text-decoration: none;
    transition: background-color 0.15s ease, color 0.15s ease;
  }
  .cx-nav-link:hover {
    background-color: #eff6ff;
    color: #2563eb;
  }
  .cx-btn-logout {
    display: inline-flex;
    align-items: center;
    padding: 9px 15px;
    border-radius: 6px;
    font-size: 15px;
    font-weight: 500;
    color: #dc2626;
    background-color: #ffffff;
    border: 1px solid #fecaca;
    text-decoration: none;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }
  .cx-btn-logout:hover {
    background-color: #fef2f2;
    border-color: #fca5a5;
  }
  .cx-btn-register {
    display: inline-flex;
    align-items: center;
    padding: 9px 18px;
    border-radius: 6px;
    font-size: 15px;
    font-weight: 600;
    color: #ffffff;
    background-color: #2563eb;
    border: 1px solid #2563eb;
    text-decoration: none;
    transition: background-color 0.15s ease;
  }
  .cx-btn-register:hover {
    background-color: #1d4ed8;
  }
  @media (max-width: 640px) {
    .cx-nav {
      flex-direction: column;
      align-items: flex-start;
      padding: 12px 16px;
    }
    .cx-nav-list {
      width: 100%;
      justify-content: flex-start;
    }
  }
`;

export const Header = ({
  loggedIn,
  accountRegistration,
  allowUnauthenticated,
  hideHistory,
  webroot = "",
  branding = "ConvertX",
}: {
  loggedIn?: boolean;
  accountRegistration?: boolean;
  allowUnauthenticated?: boolean;
  hideHistory?: boolean;
  webroot?: string;
  branding?: string;
}) => {
  let rightNav: JSX.Element;
  if (loggedIn) {
    rightNav = (
      <ul class="cx-nav-list">
        {!hideHistory && (
          <li>
            <a class="cx-nav-link" href={`${webroot}/history`}>
              History
            </a>
          </li>
        )}
        {!allowUnauthenticated ? (
          <li>
            <a class="cx-nav-link" href={`${webroot}/account`}>
              Account
            </a>
          </li>
        ) : null}
        {!allowUnauthenticated ? (
          <li>
            <a class="cx-btn-logout" href={`${webroot}/logoff`}>
              Logout
            </a>
          </li>
        ) : null}
      </ul>
    );
  } else {
    rightNav = (
      <ul class="cx-nav-list">
        <li>
          <a class="cx-nav-link" href={`${webroot}/login`}>
            Login
          </a>
        </li>
        {accountRegistration ? (
          <li>
            <a class="cx-btn-register" href={`${webroot}/register`}>
              Register
            </a>
          </li>
        ) : null}
      </ul>
    );
  }

  return (
    <>
      <style>{headerStyles}</style>
      <header class="cx-header">
        <nav class="cx-nav">
          <ul class="cx-brand-list">
            <li>
              <a href={`${webroot}/`} class="cx-brand-link" safe>
                {branding.length < 26 ? branding : branding.slice(0, 26)}
              </a>
            </li>
          </ul>
          {rightNav}
        </nav>
      </header>
    </>
  );
};