export default function TerminalFrame({ title = 'session', children }) {
  return (
    <div className="terminal-frame">
      <div className="terminal-titlebar">
        <div className="terminal-dots">
          <span />
          <span />
          <span />
        </div>
        <div className="terminal-title">{title}</div>
      </div>
      <div className="terminal-body">{children}</div>
    </div>
  );
}
