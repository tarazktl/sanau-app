// entities/configuration/lib/search-index.ts
export type Keyed = { key: string; title?: string; [k: string]: any };
export type FlatNode<T extends Keyed> = {
	key: string;
	titleLc: string;
	parentKey: string | null;
	pathKeys: string[]; // от корня до узла
	src: T;
};

const norm = (s: string) =>
	s
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, ''); // убираем диакритики

export function buildFlatIndex<T extends Keyed>(
	tree: T[]
): {
	flat: FlatNode<T>[];
	buckets: Map<string, number[]>; // первые 2 символа каждого слова -> индексы в flat
} {
	const flat: FlatNode<T>[] = [];
	const buckets = new Map<string, number[]>();

	const pushToBucket = (k: string, idx: number) => {
		const b = buckets.get(k);
		if (b) b.push(idx);
		else buckets.set(k, [idx]);
	};

	const dfs = (nodes: T[], parentKey: string | null, path: string[]) => {
		for (const n of nodes) {
			const title = String(n.title ?? '');
			const titleLc = norm(title);
			const item: FlatNode<T> = {
				key: n.key,
				titleLc,
				parentKey,
				pathKeys: [...path, n.key],
				src: n,
			};
			const idx = flat.length;
			flat.push(item);

			// Индексируем по первым 2 символам каждого слова + всей строки
			const words = titleLc.split(/\s+/);
			const seen = new Set<string>();
			for (const w of words) {
				const bKey = w.slice(0, 2);
				if (bKey.length === 2 && !seen.has(bKey)) {
					seen.add(bKey);
					pushToBucket(bKey, idx);
				}
			}

			if (Array.isArray((n as any).children) && (n as any).children.length) {
				dfs((n as any).children, n.key, item.pathKeys);
			}
		}
	};

	dfs(tree, null, []);
	return { flat, buckets };
}

export function searchInIndex<T extends Keyed>(
	qRaw: string,
	flat: FlatNode<T>[],
	buckets: Map<string, number[]>,
	limitCandidates = 6000 // предохранитель: не больше N кандидатов
): FlatNode<T>[] {
	const q = norm(qRaw).trim();
	if (!q) return [];
	if (q.length < 2) {
		// для 1 символа — слишком много совпадений → вернём пусто или ограничим
		return [];
	}
	const bKey = q.slice(0, 2);
	let candidatesIdx: number[] | undefined = buckets.get(bKey);

	let pool: FlatNode<T>[];
	if (candidatesIdx && candidatesIdx.length > 0) {
		// узкий пул из бакета
		if (candidatesIdx.length > limitCandidates) {
			candidatesIdx = candidatesIdx.slice(0, limitCandidates);
		}
		pool = candidatesIdx.map((i) => flat[i]);
	} else {
		// бакета нет — полный перебор
		pool = flat;
	}

	// простой contains с грубой сортировкой: ближе к началу — выше
	const res = pool
		.filter((n) => n.titleLc.includes(q))
		.sort((a, b) => a.titleLc.indexOf(q) - b.titleLc.indexOf(q));

	return res;
}
