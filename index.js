const Twit = require('twit');
var Jimp = require('jimp');
var fs = require('fs');
var request = require('request');
var Url = require('url');
var Path = require('path');

process.on('uncaughtException', function (err) {
  console.log('Caught exception: ', err);
});

var download = function(uri, filename, callback){
  request.head(uri, function(err, res, body){
      if (err) throw err;
    request(uri).pipe(fs.createWriteStream(filename)).on('close', callback);
  });
};

function delete_image(name){
    setTimeout(function(){
        fs.unlink(name+'.png', function(err) {
            if (err) throw err;
        });
    }, 10000);
}

require('dotenv').config()

const T = new Twit({
  consumer_key: process.env.APIKEY,
  consumer_secret: process.env.APIKEYSECRET,
  access_token: process.env.ACCESSTOKEN,
  access_token_secret: process.env.ACCESSTOKENSECRET
});

function randomIntFromInterval(min, max) { // min and max included 
    return Math.floor(Math.random() * (max - min + 1) + min)
}

function getRandomMessage(name) {
  var tag = '@' + name;
  var msgs = ['Here is your Ukraine avatar, ' + tag, 'Enjoy, ' + tag + '!', 'Free Ukraine Avatar ' + tag, 'You know you want it! ' + tag, 'Showing love for Ukraine, I see ❤️ ' + tag, 'Give it up for Ukraine!!! ' + tag];
  return msgs[randomIntFromInterval(0, msgs.length - 1)];
}

// start stream and track tweets
const stream = T.stream('statuses/filter', { track: 'Ukraine', language: 'en'});

stream.on('connected', tweet => {
    console.log("Logged in successfully!");
    checkRetweets();
    setTimeout(function () {
      randomPerson();
    }, 10000);
});

// stream.on('tweet', tweet => {
//     console.log('New Tweet: ' + tweet.id);
//     var usersDone = '';
//     fs.readFile('UsersDone.txt', 'utf8', function(err, data) {
//       if (err) throw err;
      
//       usersDone = data;
//       if (randomIntFromInterval(1, 100) == 1 && ! usersDone.includes(tweet.id_str)) {
//         console.log('Chosen Tweet: ' + tweet.id);
//         var name = 'temp-'+tweet.id;
//         var opacity = 60;
//         var flagPath = "flags/ukraine.png";
//           download(tweet.user.profile_image_url, name+'.png', function(){
//               Jimp.read(name+'.png', (err, pfp) => {
//                   if (err) throw err;
//                   Jimp.read(flagPath, (err, flag) => {
//                       if (err) throw err;
//                   pfp
//                     .resize(128, 128) // resize
//                     .composite(flag, 0, 0, {
//                       mode: Jimp.BLEND_SOURCE_OVER,
//                       opacityDest: 1,
//                       opacitySource: opacity / 100
//                    })
//                     .write(name+'.png'); // save
//                   });
//                 });
//                 setTimeout(function(){
//                   var b64content = fs.readFileSync('./' + name + '.png', { encoding: 'base64' })
          
//               // first we must post the media to Twitter
//               T.post('media/upload', { media_data: b64content }, function (err, data, response) {
//                 // now we can assign alt text to the media, for use by screen readers and
//                 // other text-based presentations and interpreters
//                 var mediaIdStr = data.media_id_string
//                 var altText = "User Avatar"
//                 var meta_params = { media_id: mediaIdStr, alt_text: { text: altText } }
          
//                 T.post('media/metadata/create', meta_params, function (err, data, response) {
//                   if (!err) {
//                     // now we can reference the media and post a tweet (media will attach to the tweet)
//                     var nameID = tweet.id_str;
//                     var name = tweet.user.screen_name;
//                     var params = {in_reply_to_status_id: nameID, status: 'Free Ukraine Avatar! ' + ' @' + name, media_ids: [mediaIdStr] };
                            
//                     T.post('statuses/update', params, function(err, data, response) {
//                       if (err) throw err;
  
//                       fs.appendFileSync('UsersDone.txt', nameID);
//                       console.log('Woohoo! Spread the love to ' + tweet.id);
//                     });
//                   }
//                 })
//               })
//                 }, 200);
//                 delete_image(name);
//           });
          
//       }
//     });
// });

function checkRetweets() {
  console.log('Checking for new retweets...');
  T.get('statuses/retweets/:id', { id: '1502626426842931201', count: 1 }, function (err, data, response) {
    if (err) {
      console.log('Error Message: ' + err.message);
      setTimeout(function () {
        checkRetweets();
      }, 60000);
      return;
    }
    for (var i = 0; i < data.length; i++) {
      tweet = data[i];
      if (tweet['id'] == null) {
        console.log('None Found.');
        setTimeout(function () {
          checkRetweets();
        }, 60000);
        return;
      }
      var usersDone = '';
      fs.readFile('UsersDone.txt', 'utf8', function(err, data) {
        if (err) throw err;
        
        usersDone = data;
        if (!usersDone.includes(tweet.id_str)) {
          console.log('Found! ID: ' + tweet.id);
          var name = 'temp-'+tweet.id;
          var opacity = 60;
          var flagPath = "flags/ukraine.png";
          if (Path.extname(Url.parse(tweet.user.profile_image_url_https).pathname).includes('xml')) {
            console.log('Serious Error! Avatar URL returned xml.');
          } else {
            download(tweet.user.profile_image_url_https.replace("_normal", ""), name+'-orig.png', function(){
                Jimp.read(name+'-orig.png', (err, pfp) => {
                    if (err) throw err;
                    Jimp.read(flagPath, (err, flag) => {
                        if (err) throw err;
                    pfp
                      .resize(400, 400) // resize
                      .composite(flag, 0, 0, {
                        mode: Jimp.BLEND_SOURCE_OVER,
                        opacityDest: 1,
                        opacitySource: opacity / 100
                     })
                      .write(name+'.png'); // save
                    });
                  });
                  // Run a second time
                  Jimp.read(name+'-orig.png', (err, pfp) => {
                    if (err) throw err;
                    Jimp.read(flagPath, (err, flag) => {
                        if (err) throw err;
                    pfp
                      .resize(400, 400) // resize
                      .composite(flag, 0, 0, {
                        mode: Jimp.BLEND_SOURCE_OVER,
                        opacityDest: 1,
                        opacitySource: opacity / 100
                     })
                      .write(name+'.png'); // save
                    });
                  });
                  setTimeout(function(){
                    var b64content = fs.readFileSync('./' + name + '.png', { encoding: 'base64' })
                  
                // first we must post the media to Twitter
                T.post('media/upload', { media_data: b64content }, function (err, data, response) {
                  // now we can assign alt text to the media, for use by screen readers and
                  // other text-based presentations and interpreters
                  var mediaIdStr = data.media_id_string
                  var altText = "User Avatar"
                  var meta_params = { media_id: mediaIdStr, alt_text: { text: altText } }
                
                  T.post('media/metadata/create', meta_params, function (err, data, response) {
                    if (!err) {
                      // now we can reference the media and post a tweet (media will attach to the tweet)
                      var nameID = tweet.id_str;
                      var name = tweet.user.screen_name;
                      var params = {in_reply_to_status_id: nameID, status: getRandomMessage(name), media_ids: [mediaIdStr] };
                              
                      T.post('statuses/update', params, function(err, data, response) {
                        if (err) throw err;
                      
                        fs.appendFileSync('UsersDone.txt', nameID + '\n');
                        console.log('Sent Tweet, liking...');
                        T.post('favorites/create', { id: data.id }, function (err, data, resp) {
                          if (err) throw err;
                          console.log('Done');
                          console.log('Woohoo! Spread the love to ' + tweet.user.name + '!');
                        });
                      });
                    }
                  })
                })
                  }, 1000);
                  delete_image(name);
            });
          }
            
        } else {
          console.log('None Found')
        }
      });
    }
    }); 
    setTimeout(function () {
      checkRetweets();
    }, 20000);
}

function randomPerson() {
  T.get('search/tweets', { q: 'Ukraine since:2011-07-11', count: 1 }, function(err, data, response) {
    if (err) {
      setTimeout(function () {
        randomPerson();
      }, 600000);
    }
    var tweet = data.statuses[0];
    console.log('New Tweet: ' + tweet.id);
      var usersDone = '';
      fs.readFile('UsersDone.txt', 'utf8', function(err, data) {
        if (err) throw err;
        
        usersDone = data;
        if ( ! usersDone.includes(tweet.id_str)) {
          console.log('User has not been done before. User ID: ' + tweet.user.id + '; Tweet ID: ' + tweet.id);
          var name = 'temp-'+tweet.id;
          var opacity = 60;
          var flagPath = "flags/ukraine.png";
          if (Path.extname(Url.parse(tweet.user.profile_image_url_https).pathname).includes('xml')) {
            console.log('Serious Error! Avatar URL returned xml.');
            randomPerson();
          } else {
            download(tweet.user.profile_image_url_https.replace("_normal", ""), name+'.png', function(){
                Jimp.read(name+'.png', (err, pfp) => {
                    if (err) throw err;
                    Jimp.read(flagPath, (err, flag) => {
                        if (err) throw err;
                    pfp
                      .resize(400, 400) // resize
                      .composite(flag, 0, 0, {
                        mode: Jimp.BLEND_SOURCE_OVER,
                        opacityDest: 1,
                        opacitySource: opacity / 100
                     })
                      .write(name+'.png'); // save
                    });
                  });
                  setTimeout(function(){
                    var b64content = fs.readFileSync('./' + name + '.png', { encoding: 'base64' })
                  
                // first we must post the media to Twitter
                T.post('media/upload', { media_data: b64content }, function (err, data, response) {
                  // now we can assign alt text to the media, for use by screen readers and
                  // other text-based presentations and interpreters
                  var mediaIdStr = data.media_id_string
                  var altText = "User Avatar"
                  var meta_params = { media_id: mediaIdStr, alt_text: { text: altText } }
                
                  T.post('media/metadata/create', meta_params, function (err, data, response) {
                    if (!err) {
                      // now we can reference the media and post a tweet (media will attach to the tweet)
                      var nameID = tweet.id_str;
                      var name = tweet.user.screen_name;
                      var params = {in_reply_to_status_id: nameID, status: getRandomMessage(name), media_ids: [mediaIdStr] };
                              
                      T.post('statuses/update', params, function(err, data, response) {
                        if (err) throw err;
                      
                        fs.appendFileSync('UsersDone.txt', nameID + '\n');
                        console.log('Sent Tweet, liking...');
                        T.post('favorites/create', { id: data.id }, function (err, data, resp) {
                          console.log('Done');
                          console.log('Woohoo! Spread the love to ' + tweet.user.name + '!');
                          setTimeout(function () {
                            randomPerson();
                          }, 600000);
                        });
                      });
                    }
                  })
                })
                  }, 1000);
                  delete_image(name);
            });
          }
            
        } else {
          randomPerson();
          return;
        }
      });
    });
}
