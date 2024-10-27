
export const concatPathnameAndLocale = (
	pathname: string,
	locale: string | null
) => {
	if (!locale) {
		return `${pathname}`;
	}

	return `${locale}${pathname}`;
};
