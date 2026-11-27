import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class ComblyOAuth2Api implements ICredentialType {
	name = 'comblyOAuth2Api';
	displayName = 'Combly OAuth2 API';
	documentationUrl = 'https://github.com/commentexport/n8n-nodes-combly#authentication';
	icon = { light: 'file:combly.svg', dark: 'file:combly.svg' } as const;
	extends = ['oAuth2Api'];
	properties: INodeProperties[] = [
		{
			displayName: 'Use Dynamic Client Registration',
			name: 'useDynamicClientRegistration',
			type: 'hidden',
			default: true,
		},
		{
			displayName: 'Server URL',
			name: 'serverUrl',
			type: 'hidden',
			default: 'https://commentexport.app/v1',
		},
		{
			displayName: 'Resource URL',
			name: 'resourceUrl',
			type: 'hidden',
			default: 'https://commentexport.app/v1',
		},
	];
}
