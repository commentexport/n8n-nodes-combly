import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
import { executeOperations, type Operation, type ResourceRoute } from './transport';
import operations from './operations.json';
import routes from './routes.json';

export class Combly implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Combly',
		name: 'combly',
		icon: {
			light: 'file:combly.svg',
			dark: 'file:combly.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
		description:
			'Comment export: export, search and draw giveaway winners from YouTube, TikTok and Instagram comments with Combly',
		defaults: {
			name: 'Combly',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'comblyOAuth2Api',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Account',
						value: 'account',
					},
					{
						name: 'Comment',
						value: 'comment',
					},
					{
						name: 'Giveaway',
						value: 'giveaway',
					},
				],
				default: 'comment',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get',
						value: 'get_account',
						description: 'Read your plan, limits and how much of them is used',
						action: 'Get your account in combly',
					},
				],
				default: 'get_account',
				displayOptions: {
					show: {
						resource: ['account'],
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Export',
						value: 'export_comments',
						description:
							"Return a loaded post's comments as CSV text (up to 1,000 rows per request)",
						action: 'Export comments in combly',
					},
					{
						name: 'Load',
						value: 'load_comments',
						description:
							"Read a post's comments and return totals and the top comments. Uses one post load unless the post is cached.",
						action: 'Load comments in combly',
					},
					{
						name: 'Search',
						value: 'search_comments',
						description: 'Find comments by keyword, author, date, questions or links',
						action: 'Search comments in combly',
					},
				],
				default: 'load_comments',
				displayOptions: {
					show: {
						resource: ['comment'],
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Draw',
						value: 'draw_giveaway',
						description:
							"Pick random winners from a post's comments under your rules and publish a winner page. Uses one giveaway draw.",
						action: 'Draw giveaway winners in combly',
					},
					{
						name: 'Get',
						value: 'get_giveaway',
						description: 'Read one of your draws: rules, winners, backups and proof code',
						action: 'Get a giveaway in combly',
					},
					{
						name: 'Get Many',
						value: 'list_giveaways',
						description: 'List your past draws, newest first',
						action: 'Get many giveaways in combly',
					},
				],
				default: 'draw_giveaway',
				displayOptions: {
					show: {
						resource: ['giveaway'],
					},
				},
			},
			{
				displayName: 'Post URL',
				name: 'load_comments__url',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'https://www.youtube.com/watch?v=...',
				description: 'Link to a YouTube video or Short, a TikTok post or an Instagram post or reel',
				displayOptions: {
					show: {
						operation: ['load_comments'],
						resource: ['comment'],
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'options_load_comments',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						operation: ['load_comments'],
						resource: ['comment'],
					},
				},
				options: [
					{
						displayName: 'Deep Read',
						name: 'deep',
						type: 'boolean',
						default: false,
						description:
							'Whether to also read newest YouTube comments beyond the top 500 (Pro and Business, uses a deep read)',
					},
				],
			},
			{
				displayName: 'Post URL',
				name: 'search_comments__url',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'https://www.youtube.com/watch?v=...',
				description: 'Link to a YouTube video or Short, a TikTok post or an Instagram post or reel',
				displayOptions: {
					show: {
						operation: ['search_comments'],
						resource: ['comment'],
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'options_search_comments',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						operation: ['search_comments'],
						resource: ['comment'],
					},
				},
				options: [
					{
						displayName: 'Author',
						name: 'author',
						type: 'string',
						default: '',
						description: 'Only comments by authors whose name contains this',
					},
					{
						displayName: 'From Date',
						name: 'from',
						type: 'string',
						default: '',
						description: 'Only comments posted on or after this date (YYYY-MM-DD)',
						placeholder: '2026-01-31',
					},
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						default: 50,
						typeOptions: {
							minValue: 1,
							numberPrecision: 0,
							maxValue: 100,
						},
						description: 'Max number of results to return',
					},
					{
						displayName: 'Only Links',
						name: 'links',
						type: 'boolean',
						default: false,
						description: 'Whether to return only comments that contain a link',
					},
					{
						displayName: 'Only Questions',
						name: 'questions',
						type: 'boolean',
						default: false,
						description: 'Whether to return only comments that ask a question',
					},
					{
						displayName: 'Page',
						name: 'page',
						type: 'number',
						default: 1,
						typeOptions: {
							minValue: 1,
							numberPrecision: 0,
						},
						description: 'Page number',
					},
					{
						displayName: 'Search Text',
						name: 'q',
						type: 'string',
						default: '',
						description: 'Keyword or phrase to find in the comment text',
					},
					{
						displayName: 'Sort',
						name: 'sort',
						type: 'options',
						default: 'top',
						description: 'Order of the comments',
						options: [
							{
								name: 'Likes',
								value: 'likes',
							},
							{
								name: 'Newest',
								value: 'newest',
							},
							{
								name: 'Oldest',
								value: 'oldest',
							},
							{
								name: 'Replies',
								value: 'replies',
							},
							{
								name: 'Top',
								value: 'top',
							},
						],
					},
					{
						displayName: 'To Date',
						name: 'to',
						type: 'string',
						default: '',
						description: 'Only comments posted on or before this date (YYYY-MM-DD)',
						placeholder: '2026-12-31',
					},
				],
			},
			{
				displayName: 'Post URL',
				name: 'export_comments__url',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'https://www.youtube.com/watch?v=...',
				description: 'Link to a YouTube video or Short, a TikTok post or an Instagram post or reel',
				displayOptions: {
					show: {
						operation: ['export_comments'],
						resource: ['comment'],
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'options_export_comments',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						operation: ['export_comments'],
						resource: ['comment'],
					},
				},
				options: [
					{
						displayName: 'Author',
						name: 'author',
						type: 'string',
						default: '',
						description: 'Only comments by authors whose name contains this',
					},
					{
						displayName: 'From Date',
						name: 'from',
						type: 'string',
						default: '',
						description: 'Only comments posted on or after this date (YYYY-MM-DD)',
						placeholder: '2026-01-31',
					},
					{
						displayName: 'Offset',
						name: 'offset',
						type: 'number',
						default: 0,
						typeOptions: {
							minValue: 0,
							numberPrecision: 0,
						},
						description: 'Skip this many rows, to get the next 1,000',
					},
					{
						displayName: 'Only Links',
						name: 'links',
						type: 'boolean',
						default: false,
						description: 'Whether to return only comments that contain a link',
					},
					{
						displayName: 'Only Questions',
						name: 'questions',
						type: 'boolean',
						default: false,
						description: 'Whether to return only comments that ask a question',
					},
					{
						displayName: 'Search Text',
						name: 'q',
						type: 'string',
						default: '',
						description: 'Keyword or phrase to find in the comment text',
					},
					{
						displayName: 'Sort',
						name: 'sort',
						type: 'options',
						default: 'top',
						description: 'Order of the comments',
						options: [
							{
								name: 'Likes',
								value: 'likes',
							},
							{
								name: 'Newest',
								value: 'newest',
							},
							{
								name: 'Oldest',
								value: 'oldest',
							},
							{
								name: 'Replies',
								value: 'replies',
							},
							{
								name: 'Top',
								value: 'top',
							},
						],
					},
					{
						displayName: 'To Date',
						name: 'to',
						type: 'string',
						default: '',
						description: 'Only comments posted on or before this date (YYYY-MM-DD)',
						placeholder: '2026-12-31',
					},
				],
			},
			{
				displayName: 'Post URL',
				name: 'draw_giveaway__url',
				type: 'string',
				default: '',
				required: true,
				placeholder: 'https://www.youtube.com/watch?v=...',
				description: 'Link to a YouTube video or Short, a TikTok post or an Instagram post or reel',
				displayOptions: {
					show: {
						operation: ['draw_giveaway'],
						resource: ['giveaway'],
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'options_draw_giveaway',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						operation: ['draw_giveaway'],
						resource: ['giveaway'],
					},
				},
				options: [
					{
						displayName: 'Backups',
						name: 'backups',
						type: 'number',
						default: 0,
						typeOptions: {
							minValue: 0,
							numberPrecision: 0,
							maxValue: 10,
						},
						description: 'Backup winners in case a winner does not reply',
					},
					{
						displayName: 'Exclude Accounts',
						name: 'exclude',
						type: 'json',
						default: '[]',
						description: 'A JSON list of usernames that cannot win, for example the host and staff',
					},
					{
						displayName: 'Hashtag',
						name: 'hashtag',
						type: 'string',
						default: '',
						description: 'A hashtag the comment must contain',
						placeholder: '#giveaway',
					},
					{
						displayName: 'Host Name',
						name: 'host_name',
						type: 'string',
						default: '',
						description: "Pro and Business: the host's name shown on the winner page",
					},
					{
						displayName: 'Host URL',
						name: 'host_url',
						type: 'string',
						default: '',
						description: "Pro and Business: a link for the host's name",
					},
					{
						displayName: 'Minimum Mentions',
						name: 'min_mentions',
						type: 'number',
						default: 0,
						typeOptions: {
							minValue: 0,
							numberPrecision: 0,
							maxValue: 10,
						},
						description: 'Minimum number of different @mentions, for example 2 for "tag 2 friends"',
					},
					{
						displayName: 'Must Contain',
						name: 'must_contain',
						type: 'json',
						default: '[]',
						description:
							'A JSON list of words that must all be in the comment, for example ["blue", "size M"]',
					},
					{
						displayName: 'One Entry Per Person',
						name: 'one_entry_per_person',
						type: 'boolean',
						default: true,
						description: "Whether to count only each person's first qualifying comment",
					},
					{
						displayName: 'Winner Page Title',
						name: 'title',
						type: 'string',
						default: '',
						description: 'Title for the public winner page, for example the prize',
					},
					{
						displayName: 'Winners',
						name: 'winners',
						type: 'number',
						default: 1,
						typeOptions: {
							minValue: 1,
							numberPrecision: 0,
							maxValue: 50,
						},
						description: 'How many winners (plan limit: free 3, Pro 20, Business 50)',
					},
				],
			},
			{
				displayName: 'Draw ID',
				name: 'get_giveaway__id',
				type: 'string',
				default: '',
				required: true,
				description: 'The draw ID from Draw or Get Many',
				displayOptions: {
					show: {
						operation: ['get_giveaway'],
						resource: ['giveaway'],
					},
				},
			},
			{
				displayName: 'Additional Fields',
				name: 'options_list_giveaways',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						operation: ['list_giveaways'],
						resource: ['giveaway'],
					},
				},
				options: [
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						default: 50,
						typeOptions: {
							minValue: 1,
							numberPrecision: 0,
							maxValue: 100,
						},
						description: 'Max number of results to return',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		return executeOperations(
			this,
			'https://commentexport.app',
			'comblyOAuth2Api',
			operations as unknown as Operation[],
			routes as Record<string, ResourceRoute>,
		);
	}
}
