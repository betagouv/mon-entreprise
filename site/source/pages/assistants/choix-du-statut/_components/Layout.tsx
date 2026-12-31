import { Grid } from '@/design-system'

import StatutsPossibles from './StatutsPossibles'

export default function Layout({ children }: { children?: React.ReactNode }) {
	return (
		<>
			<Grid container spacing={4}>
				<Grid item xs={12} md={8} lg={8}>
					{children}
				</Grid>
				<Grid item xs={12} md={4} lg={4}>
					<StatutsPossibles />
				</Grid>
			</Grid>
		</>
	)
}
