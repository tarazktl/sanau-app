import { createContext, useState } from 'react';

interface StylesInterfaces {
	background: {
		sideBar: string;
		shopsSideBar: string;
	};
}

type StylesContextType = {
	styles: any | null;
};

const globalStyles = {
	styles: {
		background: {
			sideBar: 'rgb(44, 49, 56)',
			shopsSideBar: 'rgb(62, 67, 73)',
		},
	},
};

export const GlobalStylesContext =
	createContext<StylesContextType>(globalStyles);

const initialState = {
	background: {
		sideBar: 'rgb(44, 49, 56)',
		shopsSideBar: 'rgb(62, 67, 73)',
	},
};

export const GlobalStylesProvider = ({
	children,
}: {
	children: React.ReactNode;
}) => {
	const [styles, _setStyles] = useState<StylesInterfaces>(initialState);
	return (
		<GlobalStylesContext.Provider value={{ styles }}>
			{children}
		</GlobalStylesContext.Provider>
	);
};
