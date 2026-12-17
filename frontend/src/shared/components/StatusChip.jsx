export function StatusChip({ variant = 'n', children, className = '' }) {
  return <span className={`pp-chip ${variant} ${className}`}>{children}</span>;
}

export function MatchTypeChip({ matchType }) {
  if (matchType === 'exact_match') {
    return <StatusChip variant="g">Exact match</StatusChip>;
  }
  if (matchType === 'safe_equivalent') {
    return <StatusChip variant="b">Safe equivalent</StatusChip>;
  }
  return <StatusChip variant="r">Risky substitute</StatusChip>;
}
