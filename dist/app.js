// PrettyCodeX - Desktop JSON/JS/XML formatter
// Adapted from the original Chrome extension for Electron desktop use.

document.addEventListener('DOMContentLoaded', function() {

  // Helper: open links in the system browser via Electron preload API
  function openExternal(url) {
    if (window.electronAPI && window.electronAPI.openExternal) {
      window.electronAPI.openExternal(url);
    }
  }

  // Function to download data to a file
  function download(data, filename, type) {
    var file = new Blob([data], {type: type});
    var a = document.createElement("a");
    var url = URL.createObjectURL(file);
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function() {
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }, 0);
  }

  var Formatter = {

    init: function() {
      $(function () {
        $("[data-bs-toggle~='toggle']").click(function(){
          $('div.row div.left').toggleClass('col-6 col-0');
          $('div.row div.right').toggleClass('col-6 col-12');
          $(this).find('i').toggleClass('bi-chevron-left bi-chevron-right');
        });
        $('#spacing button:first-child').trigger('click');
      });

      var theme = 'material';
      var editor = CodeMirror.fromTextArea(document.getElementById('convertedcode'), {
        mode: { name: 'javascript' },
        lineNumbers: true,
        matchBrackets: true,
        theme: theme,
        readOnly: false
      });

      var rawEditor = CodeMirror.fromTextArea(document.getElementById('rawcode'), {
        mode: { name: 'javascript' },
        lineNumbers: true,
        matchBrackets: true
      });

      rawEditor.on("change", function(cm, change) {
        setCode(cm);
      });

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

      function escapeHtml(string) {
        return String(string).replace(/[&<>"'`=\/]/g, function(s) {
          return entityMap[s];
        });
      }

      var setLastState = function(formatterState) {
        try {
          localStorage.setItem("prettycodex", formatterState);
        } catch(e) {}
      };

      var setCode = function(ele) {
        try {
          var convertedCode = "";
          var newValue = rawEditor.getValue();

          if (newValue) {
            newValue = newValue.trim();
            var finalVal = newValue;
            var comment_mark = '<-' + '-';
            var convertToXML = $('#convertToXML')[0].checked;

            if (newValue && newValue[0] === '<' && newValue.substring(0, 4) !== comment_mark && !convertToXML) {
              // XML input → JSON output
              rawEditor.setOption("mode", "xml");
              editor.setOption("mode", "javascript");
              finalVal = xml2json(newValue, {compact: true, spaces: 4});
            } else if ((newValue[0] === '[' || newValue[0] === '{') && convertToXML) {
              // JSON input → XML output
              rawEditor.setOption("mode", "javascript");
              editor.setOption("mode", "xml");
              finalVal = json2xml(newValue, {compact: true, ignoreComment: true, spaces: 4});
              jsonlint.parse(newValue); // validate
            } else if (newValue[0] === '[' || newValue[0] === '{') {
              // JSON → JSON (format + validate)
              rawEditor.setOption("mode", "javascript");
              editor.setOption("mode", "javascript");
              jsonlint.parse(newValue); // validate
            } else {
              // JS / other
              if (convertToXML)
                editor.setOption("mode", "xml");
              else
                editor.setOption("mode", "javascript");
            }

            $("#messages").html("");
            finalVal = beautify(finalVal);
            editor.setValue(finalVal);
            setLastState(rawEditor.getValue());
          } else {
            editor.setValue("");
            setLastState("");
          }
        } catch(e) {
          $("#messages").html(escapeHtml(e.message));
          // Still try to beautify even if parse fails
          try {
            var finalVal = beautify(rawEditor.getValue());
            editor.setValue(finalVal);
          } catch(e2) {}
        }
      };

      // Restore last session
      var localSaved = "";
      try { localSaved = localStorage.getItem("prettycodex") || ""; } catch(e) {}
      rawEditor.setValue(localSaved);

      // Clipboard helpers
      var copyToClipBoard = function(str) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(str).catch(function() {
            legacyCopy(str);
          });
        } else {
          legacyCopy(str);
        }
      };

      function legacyCopy(str) {
        var ta = document.createElement("textarea");
        ta.value = str;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        try { document.execCommand("copy"); } catch(e) {}
        document.body.removeChild(ta);
      }

      var pasteFromClipBoard = function(append) {
        if (navigator.clipboard && navigator.clipboard.readText) {
          navigator.clipboard.readText().then(function(text) {
            if (append)
              rawEditor.setValue(rawEditor.getValue() + text);
            else
              rawEditor.setValue(text);
          }).catch(function() {
            legacyPaste(append);
          });
        } else {
          legacyPaste(append);
        }
      };

      function legacyPaste(append) {
        document.onpaste = function(event) {
          var clipboardText = event.clipboardData.getData("Text");
          if (append)
            rawEditor.setValue(rawEditor.getValue() + clipboardText);
          else
            rawEditor.setValue(clipboardText);
          event.preventDefault();
          document.onpaste = null;
        };
        try { document.execCommand("Paste", false, null); } catch(e) {}
      }

      $('#copy').on("click", function(e) {
        copyToClipBoard(editor.getValue());
      });

      $('#paste').on("click", function(e) {
        pasteFromClipBoard(false);
      });

      $('#append').on("click", function(e) {
        pasteFromClipBoard(true);
      });

      $('#replace').on("click", function(e) {
        rawEditor.setValue(editor.getValue());
      });

      $("#download").on('click', function() {
        var data = editor.getValue().trim();
        var fileName = 'prettycodex-output.js';
        if (data[0] === '[' || data[0] === '{') {
          fileName = 'prettycodex-output.json';
        } else if (data[0] === '<') {
          fileName = 'prettycodex-output.xml';
        }
        download(data, fileName, 'text/plain');
      });

      function readFileContent(file) {
        const reader = new FileReader();
        return new Promise((resolve, reject) => {
          reader.onload = event => resolve(event.target.result);
          reader.onerror = error => reject(error);
          reader.readAsText(file);
        });
      }

      $(document).on('click touchstart', ':file', function(e) {
        $(this).val('');
      });
      $(document).on('change', ':file', function(e) {
        var jsonFile = e.target.files[0];
        if (jsonFile && jsonFile.name) {
          $("#messages").text("");
          readFileContent(jsonFile).then(content => {
            rawEditor.setValue(content);
          }).catch(err => console.log(err));
        }
      });

      $('#convertToXML').on("click", function(e) {
        setCode(rawEditor);
      });

      $('#spacing button').on('click', function() {
        var thisBtn = $(this);
        thisBtn.addClass('active').siblings().removeClass('active');
        setCode(rawEditor);
      });

      $('#clear').on("click", function(e) {
        rawEditor.setValue("");
        editor.setValue("");
        $("#messages").html("");
        setLastState("");
      });
    }
  };

  Formatter.init();
});
