# The Google client the YouTube tools sign in with, from the first of these that exists:
#   --secret <client json>      the file, sent by the user in this session
#   --client-id <id>            or the variable YOUTUBE_CLIENT_ID. The client's secret then stays in the
#                               environment's network secrets (host oauth2.googleapis.com, user name = client
#                               id, password = client secret), and the proxy adds it to each request.
# The refresh token comes from the variable THITHINK_YOUTUBE_SIGNIN when the user has saved one there,
# otherwise from the file sign_in.py wrote in this session. Never print or commit either.
import json, os, urllib.parse, urllib.request

TOKEN = '/root/.config/burmese-mystery-youtube/token.json'
TOKEN_URI = 'https://oauth2.googleapis.com/token'


def add_arguments(ap):
    ap.add_argument('--secret', help='client json; not needed when the environment keeps the client')
    ap.add_argument('--client-id', default=os.environ.get('YOUTUBE_CLIENT_ID', ''))
    ap.add_argument('--token', default=TOKEN)


class Client:
    def __init__(self, a):
        self.secret, self.token_file, self.id = None, a.token, a.client_id.strip()
        if a.secret:
            c = json.load(open(a.secret))
            c = c.get('web') or c['installed']
            self.id, self.secret = c['client_id'], c['client_secret']
        if not self.id:
            raise SystemExit('no Google client: give --client-id (or the variable YOUTUBE_CLIENT_ID), or --secret <client json>')

    def exchange(self, **form):
        if self.secret:  # otherwise the proxy adds the id and secret as a header, and Google refuses both at once
            form |= {'client_id': self.id, 'client_secret': self.secret}
        return json.load(urllib.request.urlopen(TOKEN_URI, urllib.parse.urlencode(form).encode(), timeout=60))

    def access_token(self):
        saved = os.environ.get('THITHINK_YOUTUBE_SIGNIN')
        if os.path.exists(self.token_file):
            saved = json.load(open(self.token_file))['refresh_token']
        if not saved:
            raise SystemExit('not signed in: run sign_in.py')
        return self.exchange(grant_type='refresh_token', refresh_token=saved)['access_token']
