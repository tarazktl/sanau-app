type ProviderComponent<Props = unknown> = React.ComponentType<
	React.PropsWithChildren<Props>
>;
type PropsWithoutChildren<P> = Omit<P, 'children'>;

type ProviderProps<Props> = {
	Component: ProviderComponent<Props>;
	props?: PropsWithoutChildren<Props>;
};

export function createProvider<Props>(
	Component: ProviderComponent<Props>,
	props?: PropsWithoutChildren<Props>
): ProviderProps<Props> {
	return { Component, props };
}

export function composeProviders<Providers extends Array<ProviderProps<any>>>(
	providers: Providers
): ProviderComponent {
	return function ComposedProviders({ children }) {
		return providers.reduceRight<React.ReactElement>(
			(composition, { Component, props = {} }) => (
				<Component {...props}>{composition}</Component>
			),
			<>{children}</>
		);
	};
}
