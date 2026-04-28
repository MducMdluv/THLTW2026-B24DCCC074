export default [
	{
		path: '/user',
		layout: false,
		routes: [
			{
				path: '/user/login',
				layout: false,
				name: 'login',
				component: './user/Login',
			},
			{
				path: '/user',
				redirect: '/user/login',
			},
		],
	},

	///////////////////////////////////
	// DEFAULT MENU
	{
		path: '/dashboard',
		name: 'Dashboard',
		component: './TrangChu',
		icon: 'HomeOutlined',
	},
	{
		path: '/gioi-thieu',
		name: 'About',
		component: './TienIch/GioiThieu',
		hideInMenu: true,
	},
	{
		path: '/random-user',
		name: 'RandomUser',
		component: './RandomUser',
		icon: 'ArrowsAltOutlined',
	},
	{
		path: '/todo-list',
		name: 'TodoList',
		icon: 'OrderedListOutlined',
		component: './TodoList',
	},

	{
		path: '/baitap1',
		name: 'baitap1',
		
		component: './baitap1',
	},
	{
		path: '/baitap2',
		name: 'baitap2',
		
		component: './baitap2',
	},
	{
		path: '/baitap3',
		name: 'baitap3',
		
		component: './baitap3',
	},
	{
		path: '/baitap4',
		name: 'baitap4',
		
		component: './baitap4',
	},
	{
		path: '/baitap5',
		name: 'baitap5',
		
		component: './baitap5',
	},
	{
		path: '/baitap6',
		name: 'baitap6',
		
		component: './baitap6',
	},
	{
		path: '/baitap7',
		name: 'baitap7',
		
		component: './baitap7',
	},
	
	{
		path: '/baitap8',
		name: 'baitap8',
		
		component: './baitap8',
	},
	{
		path: '/Baitap9',
		name: 'Baitap9',
		
		component: './Baitap9',
	},
	{
		path: '/Baitap10',
		name: 'Baitap10',
		
		component: './Baitap10',
	},
	{
		path: '/Baitap11',
		name: 'Baitap11',
		
		component: './Baitap11',
	},


	{
		path: '/notification',
		routes: [
			{
				path: './subscribe',
				exact: true,
				component: './ThongBao/Subscribe',
			},
			{
				path: './check',
				exact: true,
				component: './ThongBao/Check',
			},
			{
				path: './',
				exact: true,
				component: './ThongBao/NotifOneSignal',
			},
		],
		layout: false,
		hideInMenu: true,
	},
	{
		path: '/',
	},
	{
		path: '/403',
		component: './exception/403/403Page',
		layout: false,
	},
	{
		path: '/hold-on',
		component: './exception/DangCapNhat',
		layout: false,
	},
	{
		component: './exception/404',
	},
];
