// entities/configuration/lib/use-config-tree-refresh.ts
'use client';

import { useQueryClient } from '@tanstack/react-query';

import { useParams } from 'next/navigation';

import type { IConfigType } from '@/entities/configuration/types/configuration-type';

import { useCreateQueryParam } from '@/shared';

import {
	TreeNode,
	addChild,
	moveInTree,
	removeNode,
	updateTitle,
} from '../helpers/tree-utils';

// entities/configuration/lib/use-config-tree-refresh.ts

// entities/configuration/lib/use-config-tree-refresh.ts

type RefreshOpts =
	| {
			type: 'add';
			parentKey: string | null;
			node: IConfigType;
			selectId?: string | null;
	  }
	| { type: 'update'; key: string; newTitle: string; selectId?: string | null }
	| { type: 'delete'; key: string; selectId?: string | null }
	| {
			type: 'move';
			childKey: string;
			parentKey: string | null;
			index: number;
			selectId?: string | null;
	  }
	| { type: 'refetch'; selectId?: string | null }; // просто перезагрузить

export const useConfigTreeRefresh = () => {
	const qc = useQueryClient();
	const { meterType } = useParams();
	const { setQueryParam } = useCreateQueryParam();

	const key = ['configStructure-edit', meterType];

	return (opts: RefreshOpts) => {
		// 1) МГНОВЕННО правим кэш, чтобы UI обновился без ожидания
		if (opts.type !== 'refetch') {
			qc.setQueryData<IConfigType[] | undefined>(key, (prev) => {
				const data = prev ?? [];
				switch (opts.type) {
					case 'add':
						return addChild<IConfigType>(
							data as Array<TreeNode<IConfigType>>,
							opts.parentKey,
							opts.node
						);
					case 'update':
						return updateTitle<IConfigType>(
							data as Array<TreeNode<IConfigType>>,
							opts.key,
							'title',
							opts.newTitle
						) as any;
					case 'delete':
						return removeNode<IConfigType>(
							data as Array<TreeNode<IConfigType>>,
							opts.key
						);
					case 'move':
						return moveInTree<IConfigType>(
							data as Array<TreeNode<IConfigType>>,
							opts.childKey,
							opts.parentKey,
							opts.index
						);
				}
			});
		}

		// // 2) Опционально — выставляем выбранный узел в query
		// if (opts.selectId) {
		// 	setQueryParam('selectedStructure', String(opts.selectId), [
		// 		'selectedStructures',
		// 	]);
		// }

		// // 3) Фоновая синхронизация с сервером (быстрее, чем полная инвалидация)
		// //    Можно вызвать refetch только для активного запроса, не ломая UI
		// qc.refetchQueries({ queryKey: key, type: 'active' }); // не блокирует UI
		// // если хочешь жёстче — раскомментируй:
		// // qc.invalidateQueries({ queryKey: key, refetchType: 'active' });

		if (opts.selectId) {
			setQueryParam('selectedStructure', String(opts.selectId), [
				'selectedStructures',
			]);
		}

		// ✅ Добавьте небольшую задержку или используйте onSuccess мутации
		setTimeout(() => {
			qc.refetchQueries({ queryKey: key, type: 'active' });
		}, 100);
	};
};
