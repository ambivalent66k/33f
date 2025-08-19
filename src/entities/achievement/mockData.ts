import { AchievementCategory } from '@shared/types';

export const mockData: AchievementCategory[] = [
	{
		category: 'Другое',
		achievements: [
			{
				id: 'sample-1',
				name: 'Пример ачивки',
				status: 'not_earned',
				progress: 0,
				icon: '',
				description: 'Заглушка для разработки',
				obtainedDate: null,
			},
		],
	},
];


