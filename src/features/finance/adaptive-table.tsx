import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
type NodeProps = { children?: ReactNode; className?: string };
function nodes(value: ReactNode) {
  return Children.toArray(value).filter((v): v is ReactElement<NodeProps> =>
    isValidElement<NodeProps>(v),
  );
}
export function AdaptiveTable({ children }: { children: ReactElement<NodeProps> }) {
  const parts = nodes(children.props.children),
    head = parts.find((p) => p.type === "thead"),
    body = parts.find((p) => p.type === "tbody");
  const headings = nodes(nodes(head?.props.children)[0]?.props.children).map(
    (c) => c.props.children,
  );
  const rows = nodes(body?.props.children);
  return (
    <>
      <div className="table-scroll desktop-table">{children}</div>
      <div className="mobile-data-cards">
        {rows.map((row, i) => {
          const cells = nodes(row.props.children);
          return (
            <details className="mobile-data-row" key={i}>
              <summary>
                {cells[0]?.props.children}
                <span>{cells.at(-1)?.props.children}</span>
              </summary>
              <dl>
                {cells.slice(1).map((cell, j) => (
                  <div key={j}>
                    <dt>{headings[j + 1]}</dt>
                    <dd>{cell.props.children}</dd>
                  </div>
                ))}
              </dl>
            </details>
          );
        })}
      </div>
    </>
  );
}
