const styles = {
  online: { text: 'Online', box: 'bg-green-500/10 text-green-400', dot: 'bg-green-500' },
  warning: { text: 'Warning', box: 'bg-amber-500/10 text-amber-400', dot: 'bg-amber-500' },
  offline: { text: 'Offline', box: 'bg-red-500/10 text-red-400', dot: 'bg-red-500' },
}

function StatusBadge({ status }) {
  const style = styles[status]

  return (
    <span className={`flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${style.box}`}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${style.dot} ${
          status === 'online' ? 'animate-pulse' : ''
        }`}
      ></span>
      {style.text}
    </span>
  )
}

export default StatusBadge