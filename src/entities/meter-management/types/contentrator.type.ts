// {
//     "frequencyReading": 6,   //Периодичность(частота) опроса счетчиков
//     "id": "bab6d042-eb0b-411d-94e9-55657ddb7d69",
//     "frequencySynchronization": [
//       "MONDAY",
//       "WEDNESDAY"
//     ]                     //Периодичность(частота) синхронизации счетчиков
//   }

export type WeekDayType =
	| 'MONDAY'
	| 'TUESDAY'
	| 'WEDNESDAY'
	| 'THURSDAY'
	| 'FRIDAY'
	| 'SATURDAY'
	| 'SUNDAY';

export type FrequencyType = {
	frequencyReading: number;
	id: string;
	frequencySynchronization: WeekDayType[];
};

export type UpdateFrequencyType = {
	frequencyReading: number;
	frequencySynchronization: WeekDayType[];
};
