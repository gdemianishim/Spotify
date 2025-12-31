const express = require('express')
const querystring = require('querystring')
const request = require('request')
const app = express()
const port = 8080
var client_id = '390d49a8d3b74fdfbbca880c0c1c4894'
var redirect_uri = 'http://127.0.0.1:8080/callback'
const client_secret = '411709c7c29b4f479fc93ef92d1295fd'

app.get('/', (req, res) => {
    res.send('Hello')
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})

app.get('/login', function (req, res) {
    var state = "Random string";
    var scope = 'user-read-private user-read-email';

    const query = 'https://accounts.spotify.com/authorize?' + querystring.stringify({
        response_type: 'code',
        client_id: client_id,
        scope: scope,
        redirect_uri: redirect_uri,
        state: state
    });

    console.log(query);
    

    res.redirect('https://accounts.spotify.com/authorize?' +
        querystring.stringify({
            response_type: 'code',
            client_id: client_id,
            scope: scope,
            redirect_uri: redirect_uri,
            state: state
        }));
});


app.get('/callback', function (req, res) {

    var code = req.query.code || null;
    var state = req.query.state || null;

    if (state === null) {
        res.redirect('/#' +
            querystring.stringify({
                error: 'state_mismatch'
            }));
    } else {
        var authOptions = {
            url: 'https://accounts.spotify.com/api/token',
            form: {
                code: code,
                redirect_uri: redirect_uri,
                grant_type: 'authorization_code'
            },
            headers: {
                'content-type': 'application/x-www-form-urlencoded',
                'Authorization': 'Basic ' + (new Buffer.from(client_id + ':' + client_secret).toString('base64'))
            },
            json: true
        };

        request.post(authOptions, function (error, response, body) {
            if (!error && response.statusCode === 200) {
                var access_token = body.access_token;
                res.send('Success! Token: ' + access_token);
            } else {
                res.send('Error: ' + (body ? body.error : error));
            }
        });
    }
});

