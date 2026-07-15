 /*************************************************************************
 * 
 * LINANGDATA CONFIDENTIAL
 * __________________
 * 
 *  [2015] - [2018] Linangdata 
 *  All Rights Reserved.
 * 
 * NOTICE:  All information contained herein is, and remains
 * the property of Linangdata and its suppliers, if any. 
 * Dissemination of this information or reproduction of this material
 * is strictly forbidden unless prior written permission is obtained
 * from Linangdata.
 */
 
document.addEventListener('DOMContentLoaded', function() {
  const uuid = new Date().getTime();
  try {
    $.get( `https://linangdata.com/servedcontent/dynamiclinks.php?source=jsonFormatter&uuid=${uuid}`, function( data ) {
      $( "#links" ).html( data );

      $(".navopentab").unbind().on("click", function(e){
        e.preventDefault();
        var link = $(this).attr('href');
        chrome.tabs.create({url:link});
      })
    });
    $.get( `https://linangdata.com/servedcontent/bannertop.php?source=jsonFormatter&uuid=${uuid}`, function( data ) {
      if (data) {
        $( "#banner-top" ).html( data ).removeClass('hidden');
      }

      $(".navopentab").unbind().on("click", function(e){
        e.preventDefault();
        var link = $(this).attr('href');
        chrome.tabs.create({url:link});
      })
    });
    $.get( `https://linangdata.com/servedcontent/bannerbottom.php?source=jsonFormatter&uuid=${uuid}`, function( data ) {
      if (data) {
        $( "#banner-bottom" ).html( data ).removeClass('hidden');
      }

      $(".navopentab").unbind().on("click", function(e){
        e.preventDefault();
        var link = $(this).attr('href');
        chrome.tabs.create({url:link});
      })
    });
  } catch (err) {
    //console.error(err);
  }

// Function to download data to a file
function download(data, filename, type) {
  // console.log("download", data)
  var file = new Blob([data], {type: type});
  if (window.navigator.msSaveOrOpenBlob) // IE10+
    window.navigator.msSaveOrOpenBlob(file, filename);
  else { // Others
    var a = document.createElement("a"),
        url = URL.createObjectURL(file);
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function() {
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);  
    }, 0); 
  }
}
    
Formatter = {        

  init : function() {    
    $(function () {
      //$('[data-bs-toggle~="tooltip"]').tooltip({"trigger": "hover"});
      
      $("[data-bs-toggle~='toggle']").click(function(){
        $('div.row div.left').toggleClass('col-6 col-0');
        $('div.row div.right').toggleClass('col-6 col-12');
          $(this).find('i').toggleClass('bi-chevron-left bi-chevron-right');
      });
      $('#spacing button:first-child').trigger('click')
    })
    var theme = 'material'; 
    var editor = CodeMirror.fromTextArea(document.getElementById('convertedcode'),{
        mode: {
            name: 'javascript'
            //json: true
        },
        lineNumbers: true,
        matchBrackets: true,
          theme: theme
      }
    );
    var rawEditor = CodeMirror.fromTextArea(document.getElementById('rawcode'),{
        mode: {
            name: 'javascript'
            //json: true
        },
        lineNumbers: true,
        matchBrackets: true
      }
    );
    
    rawEditor.on("change", function(cm, change) {
      //console.log('rawcode')
      //console.log('rawcode' + cm.getValue())
      setCode( cm );
    })

    $('.btn').button();
    
    var entityMap = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
      '/': '&#x2F;',
      '`': '&#x60;',
      '=': '&#x3D;'
    };
        
    function escapeHtml (string) {
      return String(string).replace(/[&<>"'`=\/]/g, function (s) {
        return entityMap[s];
      });
    }

    var setLastState = function (formatterState) {
      localStorage.setItem("jsonFormatter", formatterState);
    };    
         
    var setCode = function(ele) {
      //console.log("setcode")
      try {
        var status= "&nbsp;"
        var convertedCode = ""; 

        //var newValue = ele.val();
        var newValue = rawEditor.getValue();

        if (newValue) {
          var newValue = newValue.trim();
          var finalVal = newValue;
          var comment_mark = '<-' + '-';

          //if (newValue[0] === '[' || newValue[0] === '{' ) {  
          //result = convert.js2xml(js, options);     // to convert javascript object to xml text
          //result = convert.json2xml(json, options); // to convert json text to xml text
          //result = convert.xml2js(xml, options);    // to convert xml text to javascript object
          //result = convert.xml2json(xml, options);  // to convert xml text to json text
              
          //Convert json to xml and vice verso
          var convertToXML = $('#convertToXML')[0].checked
          //console.log(convertToXML)
          if (newValue && newValue[0] === '<' && newValue.substring(0, 4) !== comment_mark  && !convertToXML) { //XML ?
            rawEditor.setOption("mode", "xml");
            editor.setOption("mode", "javascript");
            //console.log(finalVal);
            finalVal = xml2json(newValue, {compact: true, spaces: 4});  //Convert XML to json
          } else if ( (newValue[0] === '[' || newValue[0] === '{' ) && convertToXML ) {  //JSON convert to XML ?
            rawEditor.setOption("mode", "javascript");
            editor.setOption("mode", "xml");
            finalVal = json2xml(newValue, {compact: true, ignoreComment: true, spaces: 4} );
            var validateJson = jsonlint.parse(newValue);
          } else if (newValue[0] === '[' || newValue[0] === '{') { //JSON
            rawEditor.setOption("mode", "javascript");
            editor.setOption("mode", "javascript");
            var validateJson = jsonlint.parse(newValue);
            } else {
              if (convertToXML )
                editor.setOption("mode", "xml");
              else 
                editor.setOption("mode", "javascript");
              //console.log(finalVal);
            }
            //console.log(finalVal);
            $("#messages").html("");
          }    
        } catch(e) {
            //console.dir(e);
            $("#messages").html(escapeHtml(e.message));
        } finally {
            finalVal = beautify(finalVal);
            editor.setValue( finalVal )
            setLastState( rawEditor.getValue() );
        }
      }
         
      var localSaved = localStorage.getItem("jsonFormatter");
      if (!localSaved)
          localSaved = "";
      rawEditor.setValue(localSaved);

      var copyToClipBoard =  function(str, mimetype) {
        document.oncopy = function(event) {
          event.clipboardData.setData(mimetype, str);
          event.preventDefault();
        };
        try {
          var successful = document.execCommand("Copy", false, null);
          var msg = successful ? 'successful' : 'unsuccessful';
          //console.log('Copying text command was ' + msg);
        } catch (err) {
          //console.log('Oops, unable to copy');
        }
      };

      var pasteFromClipBoard =  function(elementId, append) {
        document.onpaste = function(event) {
          var clipboardText = event.clipboardData.getData("Text");
          if (append)
              rawEditor.setValue( rawEditor.getValue( ) + clipboardText );
          else 
              rawEditor.setValue( clipboardText );
          event.preventDefault();
          //setCode(rawEditor);
        };
        try {
          var successful = document.execCommand("Paste", false, null);
          var msg = successful ? 'successful' : 'unsuccessful';
          //console.log('Paste text command was ' + msg);
        } catch (err) {
          //console.log('Oops, unable to paste');
        }
      };    
         
      $('#copy').on("click", function(e) {
        var copy = editor.getValue()
        //console.log(copy)
        copyToClipBoard(copy, 'text/plain');
      });

      $('#paste').on("click", function(e) {
        pasteFromClipBoard('')
      });

      $('#append').on("click", function(e) {
        pasteFromClipBoard('', true);
      });
      
      $('#replace').on("click", function(e) {
        //$('#rawcode').val( editor.getValue() );
        rawEditor.setValue( editor.getValue() );
      });

      $("#download").on('click', function(){
        var data = editor.getValue().trim();
        var fileName = 'prettyJSONDownload.js'
        if (data[0] === '[' || data[0] === '{') {
          fileName = 'prettyJSONDownload.json'
        }
        download(data, fileName, 'text/plain')
      });

      function readFileContent(file) {
        const reader = new FileReader()
        return new Promise((resolve, reject) => {
          reader.onload = event => resolve(event.target.result)
          reader.onerror = error => reject(error)
          reader.readAsText(file)
        })
      }   
  
      $(document).on('click touchstart', ':file', function (e) {
        $(this).val('');
      });
      $(document).on('change', ':file', function (e) {
        // console.log('On change :file')
        var jsonFile = e.target.files[0]
        if (jsonFile && jsonFile.name) {
          $("#error").text("");
          $("#messages").text("");
          // console.log('json file name', jsonFile.name); 
          readFileContent(jsonFile).then(content => {
            rawEditor.setValue(content)
          }).catch(err => console.log(err))
        } 
      });
         
      $('#convertToXML').on("click", function(e) {
        setCode(rawEditor);    
      });

      $('#spacing button').on('click', function() {
        var thisBtn = $(this);
        thisBtn.addClass('active').siblings().removeClass('active');
        // console.log('filter',thisBtn.val() )
        setCode(rawEditor); 
      });
        
      $('#clear').on("click", function(e) {
        rawEditor.setValue( "" );
        editor.setValue( "" );
      })
      
      $('#convertedcode').on("change", function(e) {
        //console.log('convertedcode')
      }); 

      $("#linangdata").click(function(){ 
        chrome.tabs.create({url:"https://linangdata.com"});
      });

      $(".navopentab").on("click", function(e){
        e.preventDefault();
        var link = $(this).attr('href');
        chrome.tabs.create({url:link});
      })


      $(".resize").click(function(e){     
        //console.log(e)
        e.preventDefault();
        e.stopPropagation();

        if ( $('#resize i').hasClass('glyphicon-resize-full') ) {
            $('#formatter').addClass('large');
            $('#resize i').removeClass('glyphicon-resize-full');
            $('#resize i').addClass('glyphicon-resize-small');

        } else {
            $('#formatter').removeClass('large');
            $('#resize i').removeClass('glyphicon-resize-small');
            $('#resize i').addClass('glyphicon-resize-full');
        }
      })
    }
}

Formatter.init(); //Build formatter

});

