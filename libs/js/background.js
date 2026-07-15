try {
    importScripts("libs/lz-string.min.js");
} catch (e) {
    console.log(e);
}

function updateContext() {
	chrome.contextMenus.removeAll();
	chrome.contextMenus.create({
		"id": "prettyJSON", 
		"title": 'Format JS', 
		"contexts":["selection"]
	});
}
updateContext();

chrome.contextMenus.onClicked.addListener(function(info, tab) { openJSONFormatterTab(info, tab); } );

function openJSONFormatterTab(info, tab) {
	// console.log(info)
	var selectionText = info.selectionText.trim();
	// var length = 19900;
	// selectionText = selectionText.substring(0, length); //Trim to maximum allowed length
	selectionText = LZString.compressToEncodedURIComponent(selectionText);
	selectionText = (selectionText && '?js=' + selectionText) || '';
	// console.log(selectionText)
	// var url = 'http://localhost/development/linang/json-formatter/' + selectionText;
	var url = 'https://linangdata.com/json-formatter/' + selectionText;
	chrome.tabs.create({ url });
}