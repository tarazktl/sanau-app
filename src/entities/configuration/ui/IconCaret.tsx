import { IconCaretRight, IconCaretRightFilled } from '@tabler/icons-react';


type CaretProps = {
	open: boolean;
	hasChildren: boolean; // true, если у папки есть дети (length > 0)
	onToggle: (e: React.MouseEvent) => void;
};

export function Caret({ open, hasChildren, onToggle }: CaretProps) {
	const Icon = hasChildren ? IconCaretRightFilled : IconCaretRight;
	return (
		<button
			type="button"
			aria-label={open ? 'Collapse' : 'Expand'}
			aria-expanded={open}
			onClick={(e) => {
				e.stopPropagation();
				onToggle(e);
			}}
			onMouseDown={(e) => e.stopPropagation()}
			style={{
				border: 'none',
				background: 'transparent',
				cursor: 'pointer',
				width: 20,
				height: 20,
				padding: 0,
				display: 'inline-flex',
				alignItems: 'center',
				justifyContent: 'center',
				transform: open ? 'rotate(90deg)' : 'rotate(0deg)',
				transition: 'transform 160ms ease', // плавный поворот
			}}
		>
			<Icon size={16} />
		</button>
	);
}
