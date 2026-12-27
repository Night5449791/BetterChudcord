// Generated from Equicord src/plugins. Do not edit by hand.
export var equicordCatalog = [
 {
  "id": "accountPanelServerProfile",
  "name": "AccountPanelServerProfile",
  "description": "Right click your account panel in the bottom left to view your profile in the current server",
  "tags": [
   "Appearance",
   "Servers"
  ],
  "settings": [
   {
    "key": "prioritizeServerProfile",
    "type": "boolean",
    "label": "prioritizeServerProfile",
    "description": "Prioritize Server Profile when left clicking your account panel",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "addAttachments",
  "name": "AddAttachments",
  "description": "Allows you to add new attachments while editing messages",
  "tags": [],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "alwaysAnimate",
  "name": "AlwaysAnimate",
  "description": "Animates anything that can be animated",
  "tags": [
   "Appearance",
   "Fun"
  ],
  "settings": [
   {
    "key": "icons",
    "type": "boolean",
    "label": "icons",
    "description": "Always animate server icons, avatars, decor and more",
    "defaultValue": true
   },
   {
    "key": "statusEmojis",
    "type": "boolean",
    "label": "statusEmojis",
    "description": "Always animate status emojis",
    "defaultValue": true
   },
   {
    "key": "serverBanners",
    "type": "boolean",
    "label": "serverBanners",
    "description": "Always animate server banners",
    "defaultValue": true
   },
   {
    "key": "nameplates",
    "type": "boolean",
    "label": "nameplates",
    "description": "Always animate nameplates",
    "defaultValue": true
   },
   {
    "key": "roleGradients",
    "type": "boolean",
    "label": "roleGradients",
    "description": "Always animate role gradients",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "alwaysExpandRoles",
  "name": "AlwaysExpandRoles",
  "description": "Always expands the role list in profile popouts",
  "tags": [
   "Appearance",
   "Roles"
  ],
  "settings": [
   {
    "key": "hideArrow",
    "type": "boolean",
    "label": "hideArrow",
    "description": "Hide Arrow",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "alwaysTrust",
  "name": "AlwaysTrust",
  "description": "Removes the annoying untrusted domain and suspicious file popup",
  "tags": [
   "Utility"
  ],
  "settings": [
   {
    "key": "domain",
    "type": "boolean",
    "label": "domain",
    "description": "Remove the untrusted domain popup when opening links",
    "defaultValue": true
   },
   {
    "key": "file",
    "type": "boolean",
    "label": "file",
    "description": "Remove the 'Potentially Dangerous Download' popup when opening links",
    "defaultValue": true
   },
   {
    "key": "noDeleteSafety",
    "type": "boolean",
    "label": "noDeleteSafety",
    "description": "Removes the enter server name requirement when deleting a server",
    "defaultValue": true
   },
   {
    "key": "confirmModal",
    "type": "boolean",
    "label": "confirmModal",
    "description": "Should a \"are you sure you want to delete\" modal be shown?",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "anonymiseFileNames",
  "name": "AnonymiseFileNames",
  "description": "Anonymise uploaded file names",
  "tags": [
   "Privacy",
   "Utility"
  ],
  "settings": [
   {
    "key": "anonymiseByDefault",
    "type": "boolean",
    "label": "anonymiseByDefault",
    "description": "Whether to anonymise file names by default",
    "defaultValue": true
   },
   {
    "key": "spoilerMessages",
    "type": "boolean",
    "label": "spoilerMessages",
    "description": "Spoiler messages",
    "defaultValue": false
   },
   {
    "key": "randomisedLength",
    "type": "number",
    "label": "randomisedLength",
    "description": "Random characters length",
    "defaultValue": 7,
    "min": 1
   },
   {
    "key": "consistent",
    "type": "string",
    "label": "consistent",
    "description": "Consistent filename",
    "defaultValue": "image"
   },
   {
    "key": "dateFormat",
    "type": "string",
    "label": "dateFormat",
    "description": "Date format (YYYY, MM, DD, HH, mm, ss, SSS are supported)",
    "defaultValue": "YYYY-MM-DD_HH-mm-ss-SSS"
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "autoDndWhilePlaying.discordDesktop",
  "name": "AutoDNDWhilePlaying",
  "description": "Automatically updates your online status (online, idle, dnd) when launching games",
  "tags": [
   "Activity",
   "Utility"
  ],
  "settings": [
   {
    "key": "statusToSet",
    "type": "select",
    "label": "statusToSet",
    "description": "Status to set while playing a game",
    "options": [
     {
      "label": "Online",
      "value": "online"
     },
     {
      "label": "Idle",
      "value": "idle"
     },
     {
      "label": "Do Not Disturb",
      "value": "dnd"
     },
     {
      "label": "Invisible",
      "value": "invisible"
     }
    ],
    "defaultValue": "dnd"
   }
  ],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "betterFolders",
  "name": "BetterFolders",
  "description": "Shows server folders on dedicated sidebar and adds folder related improvements",
  "tags": [
   "Organisation",
   "Servers",
   "Appearance"
  ],
  "settings": [
   {
    "key": "sidebar",
    "type": "boolean",
    "label": "sidebar",
    "description": "Display servers from folder on dedicated sidebar",
    "defaultValue": true
   },
   {
    "key": "sidebarAnim",
    "type": "boolean",
    "label": "sidebarAnim",
    "description": "Animate opening the folder sidebar",
    "defaultValue": true
   },
   {
    "key": "closeAllFolders",
    "type": "boolean",
    "label": "closeAllFolders",
    "description": "Close all folders when selecting a server not in a folder",
    "defaultValue": false
   },
   {
    "key": "closeAllHomeButton",
    "type": "boolean",
    "label": "closeAllHomeButton",
    "description": "Close all folders when clicking on the home button",
    "defaultValue": false
   },
   {
    "key": "closeOthers",
    "type": "boolean",
    "label": "closeOthers",
    "description": "Close other folders when opening a folder",
    "defaultValue": false
   },
   {
    "key": "closeServerFolder",
    "type": "boolean",
    "label": "closeServerFolder",
    "description": "Close folder when selecting a server in that folder",
    "defaultValue": false
   },
   {
    "key": "forceOpen",
    "type": "boolean",
    "label": "forceOpen",
    "description": "Force a folder to open when switching to a server of that folder",
    "defaultValue": false
   },
   {
    "key": "keepIcons",
    "type": "boolean",
    "label": "keepIcons",
    "description": "Keep showing guild icons in the primary guild bar folder when it's open in the BetterFolders sidebar",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "betterGifAltText",
  "name": "BetterGifAltText",
  "description": "Change GIF alt text from simply being 'GIF' to containing the gif tags / filename",
  "tags": [
   "Media",
   "Accessibility",
   "Customisation"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "betterGifPicker",
  "name": "BetterGifPicker",
  "description": "Makes the gif picker open the favorite category by default",
  "tags": [
   "Emotes",
   "Customisation"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "betterRoleContext",
  "name": "BetterRoleContext",
  "description": "Adds options to copy role color / edit role / view role icon when right clicking roles in the user profile or in the member list",
  "tags": [
   "Roles",
   "Appearance"
  ],
  "settings": [
   {
    "key": "roleIconFileFormat",
    "type": "select",
    "label": "roleIconFileFormat",
    "description": "File format to use when viewing role icons",
    "options": [
     {
      "label": "png",
      "value": "png"
     },
     {
      "label": "webp",
      "value": "webp"
     },
     {
      "label": "jpg",
      "value": "jpg"
     }
    ],
    "defaultValue": "png"
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "betterRoleDot",
  "name": "BetterRoleDot",
  "description": "Copy role colour on RoleDot (accessibility setting) click. Also allows using both RoleDot and coloured names simultaneously",
  "tags": [
   "Roles",
   "Appearance"
  ],
  "settings": [
   {
    "key": "bothStyles",
    "type": "boolean",
    "label": "bothStyles",
    "description": "Show both role dot and coloured names",
    "defaultValue": false
   },
   {
    "key": "copyRoleColorInProfilePopout",
    "type": "boolean",
    "label": "copyRoleColorInProfilePopout",
    "description": "Allow click on role dot in profile popout to copy role color",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "betterSearch",
  "name": "BetterSearch",
  "description": "Allows you to use channel message search options that aren't normally available",
  "tags": [],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "betterSessions",
  "name": "BetterSessions",
  "description": "Enhances the sessions (devices) menu. Allows you to view exact timestamps, give each session a custom name, and receive notifications about new sessions.",
  "tags": [
   "Notifications",
   "Customisation",
   "Utility"
  ],
  "settings": [
   {
    "key": "backgroundCheck",
    "type": "boolean",
    "label": "backgroundCheck",
    "description": "Check for new sessions in the background, and display notifications when they are detected",
    "defaultValue": false
   },
   {
    "key": "checkInterval",
    "type": "number",
    "label": "checkInterval",
    "description": "How often to check for new sessions in the background (if enabled), in minutes",
    "defaultValue": 20,
    "min": 1
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "betterSettings",
  "name": "BetterSettings",
  "description": "Enhances your settings-menu-opening experience",
  "tags": [
   "Appearance",
   "Customisation",
   "Organisation"
  ],
  "settings": [
   {
    "key": "disableFade",
    "type": "boolean",
    "label": "disableFade",
    "description": "Disable the crossfade animation",
    "defaultValue": true
   },
   {
    "key": "organizeMenu",
    "type": "boolean",
    "label": "organizeMenu",
    "description": "Organizes the settings cog context menu into categories",
    "defaultValue": true
   },
   {
    "key": "eagerLoad",
    "type": "boolean",
    "label": "eagerLoad",
    "description": "Removes the loading delay when opening the menu for the first time",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "betterUploadButton",
  "name": "BetterUploadButton",
  "description": "Upload with a single click, open menu with right click",
  "tags": [
   "Utility",
   "Shortcuts"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "betterYoutubeEmbeds.desktop",
  "name": "BetterYouTubeEmbeds",
  "description": "Block ads & bypass UMG blocks",
  "tags": [
   "Media",
   "Utility"
  ],
  "settings": [
   {
    "key": "fixBlockedEmbeds",
    "type": "boolean",
    "label": "fixBlockedEmbeds",
    "description": "Restore videos blocked from displaying in Discord, for example by UMG",
    "defaultValue": true
   },
   {
    "key": "blockAds",
    "type": "boolean",
    "label": "blockAds",
    "description": "Blocks ads in YouTube embeds and WatchTogether. Video may take some seconds to load, due to YouTube's anti-ad measures",
    "defaultValue": true
   },
   {
    "key": "youtubeDescription",
    "type": "boolean",
    "label": "youtubeDescription",
    "description": "Adds descriptions to youtube video embeds",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "biggerStreamPreview",
  "name": "BiggerStreamPreview",
  "description": "This plugin allows you to enlarge stream previews",
  "tags": [
   "Media",
   "Appearance"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "blurNsfw",
  "name": "BlurNSFW",
  "description": "Blur attachments in NSFW channels until hovered",
  "tags": [
   "Privacy",
   "Appearance"
  ],
  "settings": [
   {
    "key": "blurAmount",
    "type": "number",
    "label": "blurAmount",
    "description": "Blur Amount (in pixels)",
    "defaultValue": 10,
    "min": 0
   },
   {
    "key": "blurAllChannels",
    "type": "boolean",
    "label": "blurAllChannels",
    "description": "Blur attachments in all channels (not just NSFW)",
    "defaultValue": false
   },
   {
    "key": "ignoredChannels",
    "type": "string",
    "label": "ignoredChannels",
    "description": "List of channel IDs to not blur attachments in, separated by a space or comma",
    "defaultValue": ""
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "callTimer",
  "name": "CallTimer",
  "description": "Add call timers for all users in voice channels and in the connection status.",
  "tags": [
   "Voice",
   "Utility"
  ],
  "settings": [
   {
    "key": "allCallTimers",
    "type": "boolean",
    "label": "allCallTimers",
    "description": "Add call timer to all users in a server voice channel",
    "defaultValue": false
   },
   {
    "key": "showWithoutHover",
    "type": "boolean",
    "label": "showWithoutHover",
    "description": "Always show the timer without needing to hover",
    "defaultValue": false
   },
   {
    "key": "showRoleColor",
    "type": "boolean",
    "label": "showRoleColor",
    "description": "Show the user's role color (if this plugin in enabled)",
    "defaultValue": false
   },
   {
    "key": "trackSelf",
    "type": "boolean",
    "label": "trackSelf",
    "description": "Also track yourself",
    "defaultValue": false
   },
   {
    "key": "showSeconds",
    "type": "boolean",
    "label": "showSeconds",
    "description": "Show seconds in the timer",
    "defaultValue": false
   },
   {
    "key": "watchLargeGuilds",
    "type": "boolean",
    "label": "watchLargeGuilds",
    "description": "Track users in large guilds. This may cause lag if you're in a lot of large guilds with active voice users. Tested with up to 2000 active voice users with no issues.",
    "defaultValue": false
   },
   {
    "key": "showInHoverCard",
    "type": "boolean",
    "label": "showInHoverCard",
    "description": "Show how long a user has been connected when hovering over them in a voice channel",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "characterCounter",
  "name": "CharacterCounter",
  "description": "Adds a character counter to the chat input",
  "tags": [
   "Utility"
  ],
  "settings": [
   {
    "key": "colorEffects",
    "type": "boolean",
    "label": "colorEffects",
    "description": "Enable yellow/red colouring as you get closer to the character limit",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "clearURLs",
  "name": "ClearURLs",
  "description": "Automatically removes tracking elements from URLs you send",
  "tags": [
   "Privacy",
   "Utility"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "clientTheme",
  "name": "ClientTheme",
  "description": "Recreation of the old client theme experiment. Add a color to your Discord client theme",
  "tags": [
   "Appearance",
   "Customisation"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": true,
  "hasStop": true,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "colorSighted",
  "name": "ColorSighted",
  "description": "Removes the colorblind-friendly icons from statuses, just like 2015-2017 Discord",
  "tags": [
   "Appearance",
   "Accessibility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "consoleJanitor",
  "name": "ConsoleJanitor",
  "description": "Disables annoying console messages/errors",
  "tags": [
   "Developers",
   "Console",
   "Utility"
  ],
  "settings": [
   {
    "key": "disableLoggers",
    "type": "boolean",
    "label": "disableLoggers",
    "description": "Disables Discords loggers",
    "defaultValue": false
   },
   {
    "key": "disableSpotifyLogger",
    "type": "boolean",
    "label": "disableSpotifyLogger",
    "description": "Disable the Spotify logger, which leaks account information and access token",
    "defaultValue": true
   },
   {
    "key": "whitelistedLoggers",
    "type": "string",
    "label": "whitelistedLoggers",
    "description": "Semicolon (;) separated list of loggers to allow even if others are hidden",
    "defaultValue": "GatewaySocket; Routing/Utils"
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "consoleShortcuts",
  "name": "ConsoleShortcuts",
  "description": "Adds shorter Aliases for many things on the window. Run `shortcutList` for a list.",
  "tags": [
   "Developers",
   "Console",
   "Shortcuts",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "copyEmojiMarkdown",
  "name": "CopyEmojiMarkdown",
  "description": "Allows you to copy emojis as formatted string (<:blobcatcozy:1026533070955872337>)",
  "tags": [
   "Emotes",
   "Utility"
  ],
  "settings": [
   {
    "key": "copyUnicode",
    "type": "boolean",
    "label": "copyUnicode",
    "description": "Copy the raw unicode character instead of :name: for default emojis (👽)",
    "defaultValue": true
   }
  ],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "copyFileContents",
  "name": "CopyFileContents",
  "description": "Adds a button to text file attachments to copy their contents",
  "tags": [
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "copyUserURLs",
  "name": "CopyUserURLs",
  "description": "Adds a 'Copy User URL' option to the user context menu.",
  "tags": [
   "Utility",
   "Friends"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "crashHandler",
  "name": "CrashHandler",
  "description": "Utility plugin for handling and possibly recovering from crashes without a restart",
  "tags": [
   "Utility",
   "Developers"
  ],
  "settings": [
   {
    "key": "attemptToPreventCrashes",
    "type": "boolean",
    "label": "attemptToPreventCrashes",
    "description": "Whether to attempt to prevent Discord crashes.",
    "defaultValue": true
   },
   {
    "key": "attemptToNavigateToHome",
    "type": "boolean",
    "label": "attemptToNavigateToHome",
    "description": "Whether to attempt to navigate to the home when preventing Discord crashes.",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "customCommands",
  "name": "CustomCommands",
  "description": "Allows you to create custom slash commands / tags",
  "tags": [
   "Commands",
   "Customisation",
   "Utility"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "customIdle",
  "name": "CustomIdle",
  "description": "Allows you to set the time before Discord goes idle (or disable auto-idle)",
  "tags": [
   "Activity",
   "Customisation"
  ],
  "settings": [
   {
    "key": "idleTimeout",
    "type": "number",
    "label": "idleTimeout",
    "description": "Minutes before Discord goes idle (0 to disable auto-idle)",
    "defaultValue": 10
   },
   {
    "key": "remainInIdle",
    "type": "boolean",
    "label": "remainInIdle",
    "description": "When you come back to Discord, remain idle until you confirm you want to go online",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "customRPC",
  "name": "CustomRPC",
  "description": "Add a fully customisable Rich Presence (Game status) to your Discord profile",
  "tags": [
   "Activity",
   "Customisation"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "dearrow",
  "name": "Dearrow",
  "description": "Makes YouTube embed titles and thumbnails less sensationalist, powered by Dearrow",
  "tags": [
   "Media",
   "Utility"
  ],
  "settings": [
   {
    "key": "hideButton",
    "type": "boolean",
    "label": "hideButton",
    "description": "Hides the Dearrow button from YouTube embeds",
    "defaultValue": false
   },
   {
    "key": "dearrowByDefault",
    "type": "boolean",
    "label": "dearrowByDefault",
    "description": "Dearrow videos automatically",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "decor",
  "name": "Decor",
  "description": "Create and use your own custom avatar decorations, or pick your favorite from the presets.",
  "tags": [
   "Appearance",
   "Customisation"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "devCompanion.dev",
  "name": "DevCompanion",
  "description": "Dev Companion Plugin. Please report anything not working or being weird (most likely its a bug) to sadan, either ping or dm, thanks!",
  "tags": [
   "Developers",
   "Utility"
  ],
  "settings": [
   {
    "key": "notifyOnAutoConnect",
    "type": "boolean",
    "label": "notifyOnAutoConnect",
    "description": "Whether to notify when Dev Companion has automatically connected.",
    "defaultValue": true
   },
   {
    "key": "usePatchedModule",
    "type": "boolean",
    "label": "usePatchedModule",
    "description": "On extract requests, reply with the current patched module (if it is patched) instead of the original.",
    "defaultValue": true
   },
   {
    "key": "reloadAfterToggle",
    "type": "boolean",
    "label": "reloadAfterToggle",
    "description": "Reload after a disable/enable plugin command is recived.",
    "defaultValue": true
   }
  ],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": true,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "directFileDownload.desktop",
  "name": "DirectFileDownload",
  "description": "Directly download files from Discord instead of opening them in the browser",
  "tags": [],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "disableCallIdle",
  "name": "DisableCallIdle",
  "description": "Disables automatically getting kicked from a DM voice call after 3 minutes and being moved to an AFK voice channel.",
  "tags": [
   "Voice",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noDeepLinks.web",
  "name": "DisableDeepLinks",
  "description": "Disables Discord's stupid deep linking feature which tries to force you to use their Desktop App",
  "tags": [
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "dontRoundMyTimestamps",
  "name": "DontRoundMyTimestamps",
  "description": "Always rounds relative timestamps down, so 7.6y becomes 7y instead of 8y",
  "tags": [
   "Appearance",
   "Utility"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "editUsers",
  "name": "EditUsers",
  "description": "Customize how users appear in your Discord client.",
  "tags": [
   "Appearance",
   "Customisation"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "experiments",
  "name": "Experiments",
  "description": "Enable Access to Experiments & other dev-only features in Discord!",
  "tags": [
   "Developers",
   "Utility"
  ],
  "settings": [
   {
    "key": "toolbarDevMenu",
    "type": "boolean",
    "label": "toolbarDevMenu",
    "description": "Change the Help (?) toolbar button (top right in chat) to Discord's developer menu",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "expressionManager",
  "name": "ExpressionManager",
  "description": "Clone Emotes & Stickers. Adds context menu options to quickly clone, edit, or delete them. Also adds Copy & Save options for stickers",
  "tags": [
   "Emotes",
   "Servers"
  ],
  "settings": [
   {
    "key": "editAndDelete",
    "type": "boolean",
    "label": "editAndDelete",
    "description": "Add \"Edit\" and \"Delete\" options to the expression picker context menu",
    "defaultValue": true
   },
   {
    "key": "stickerCopyAndOpen",
    "type": "boolean",
    "label": "stickerCopyAndOpen",
    "description": "Add \"Copy Sticker Link\" and \"Open Sticker Link\" options to the sticker context menu",
    "defaultValue": true
   },
   {
    "key": "recents",
    "type": "boolean",
    "label": "recents",
    "description": "Add \"Remove from Recents\" option to the context menu of frequently used expressions",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "f8break",
  "name": "F8Break",
  "description": "Pause the client when you press F8 with DevTools (+ breakpoints) open.",
  "tags": [
   "Developers",
   "Shortcuts"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "fakeNitro",
  "name": "FakeNitro",
  "description": "Allows you to send fake emojis/stickers, use nitro themes, and stream in nitro quality",
  "tags": [
   "Emotes",
   "Appearance",
   "Customisation",
   "Chat"
  ],
  "settings": [
   {
    "key": "enableEmojiBypass",
    "type": "boolean",
    "label": "enableEmojiBypass",
    "description": "Allows sending fake emojis (also bypasses missing permission to use custom emojis)",
    "defaultValue": true
   },
   {
    "key": "transformEmojis",
    "type": "boolean",
    "label": "transformEmojis",
    "description": "Whether to transform fake emojis into real ones",
    "defaultValue": true
   },
   {
    "key": "enableStickerBypass",
    "type": "boolean",
    "label": "enableStickerBypass",
    "description": "Allows sending fake stickers (also bypasses missing permission to use stickers)",
    "defaultValue": true
   },
   {
    "key": "transformStickers",
    "type": "boolean",
    "label": "transformStickers",
    "description": "Whether to transform fake stickers into real ones",
    "defaultValue": true
   },
   {
    "key": "transformCompoundSentence",
    "type": "boolean",
    "label": "transformCompoundSentence",
    "description": "Whether to transform fake stickers and emojis in compound sentences (sentences with more content than just the fake emoji or sticker link)",
    "defaultValue": false
   },
   {
    "key": "enableStreamQualityBypass",
    "type": "boolean",
    "label": "enableStreamQualityBypass",
    "description": "Allow streaming in nitro quality",
    "defaultValue": true
   },
   {
    "key": "enableClipsBypass",
    "type": "boolean",
    "label": "enableClipsBypass",
    "description": "Allow using Clips without Nitro",
    "defaultValue": true
   },
   {
    "key": "useStickerHyperLinks",
    "type": "boolean",
    "label": "useStickerHyperLinks",
    "description": "Whether to use hyperlinks when sending fake stickers",
    "defaultValue": true
   },
   {
    "key": "useEmojiHyperLinks",
    "type": "boolean",
    "label": "useEmojiHyperLinks",
    "description": "Whether to use hyperlinks when sending fake emojis",
    "defaultValue": true
   },
   {
    "key": "hyperLinkText",
    "type": "string",
    "label": "hyperLinkText",
    "description": "What text the hyperlink should use. {{NAME}} will be replaced with the emoji/sticker name.",
    "defaultValue": "{{NAME}}"
   },
   {
    "key": "disableEmbedPermissionCheck",
    "type": "boolean",
    "label": "disableEmbedPermissionCheck",
    "description": "Whether to disable the embed permission check when sending fake emojis and stickers",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "fakeProfileThemes",
  "name": "FakeProfileThemes",
  "description": "Allows profile theming by hiding the colors in your bio thanks to invisible 3y3 encoding",
  "tags": [
   "Appearance",
   "Customisation"
  ],
  "settings": [
   {
    "key": "nitroFirst",
    "type": "select",
    "label": "nitroFirst",
    "description": "Default color source if both are present",
    "options": [
     {
      "label": "Nitro colors",
      "value": true
     },
     {
      "label": "Fake colors",
      "value": false
     }
    ],
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "favEmojiFirst",
  "name": "FavoriteEmojiFirst",
  "description": "Puts your favorite emoji first in the emoji autocomplete and also has emoji alias.",
  "tags": [
   "Emotes",
   "Customisation"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": true,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "fixCodeblockGap",
  "name": "FixCodeblockGap",
  "description": "Removes the gap between codeblocks and text below it",
  "tags": [
   "Appearance"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "fixImagesQuality",
  "name": "FixImagesQuality",
  "description": "Improves quality of images by loading them at their original resolution",
  "tags": [
   "Media",
   "Appearance"
  ],
  "settings": [
   {
    "key": "originalImagesInChat",
    "type": "boolean",
    "label": "originalImagesInChat",
    "description": "Also load the original image in Chat. WARNING: Read the caveats above",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "fixSpotifyEmbeds.desktop",
  "name": "FixSpotifyEmbeds",
  "description": "Fixes spotify embeds being incredibly loud by letting you customise the volume",
  "tags": [
   "Media",
   "Customisation"
  ],
  "settings": [
   {
    "key": "volume",
    "type": "number",
    "label": "volume",
    "description": "The volume % to set for spotify embeds. Anything above 10% is veeeery loud",
    "defaultValue": 10
   }
  ],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "forceOwnerCrown",
  "name": "ForceOwnerCrown",
  "description": "Force the owner crown next to usernames even if the server is large.",
  "tags": [
   "Roles",
   "Appearance",
   "Servers"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "friendInvites",
  "name": "FriendInvites",
  "description": "Create and manage friend invite links via slash commands (/create friend invite, /view friend invites, /revoke friend invites).",
  "tags": [
   "Friends",
   "Commands"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "fullSearchContext",
  "name": "FullSearchContext",
  "description": "Makes the message context menu in message search results have all options you'd expect",
  "tags": [
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "gameActivityToggle",
  "name": "GameActivityToggle",
  "description": "Adds a button next to the mic and deafen button to toggle game activity. Right click it to toggle Spotify activity.",
  "tags": [
   "Activity",
   "Shortcuts"
  ],
  "settings": [
   {
    "key": "oldIcon",
    "type": "boolean",
    "label": "oldIcon",
    "description": "Use the old icon style before Discord icon redesign",
    "defaultValue": false
   },
   {
    "key": "location",
    "type": "select",
    "label": "location",
    "description": "Where to show the game activity toggle button",
    "options": [
     {
      "label": "Next to Mute/Deafen",
      "value": "PANEL"
     },
     {
      "label": "Equicord Toolbox",
      "value": "TOOLBOX"
     }
    ],
    "defaultValue": "PANEL"
   }
  ],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "gifPaste",
  "name": "GifPaste",
  "description": "Makes picking a gif in the gif picker insert a link into the chatbox instead of instantly sending it",
  "tags": [
   "Media",
   "Chat"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "gifProviderSwitcher",
  "name": "GifProviderSwitcher",
  "description": "Allows you to use Tenor or Giphy GIF search instead of Klipy",
  "tags": [
   "Media",
   "Chat",
   "Emotes"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "greetStickerPicker",
  "name": "GreetStickerPicker",
  "description": "Allows you to use any greet sticker instead of only the random one by right-clicking the 'Wave to say hi!' button",
  "tags": [
   "Emotes",
   "Customisation"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "hideAttachments",
  "name": "HideMedia",
  "description": "Hide attachments and embeds for individual messages via hover button",
  "tags": [
   "Chat",
   "Appearance"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "ignoreActivities",
  "name": "IgnoreActivities",
  "description": "Ignore activities from showing up on your status ONLY. You can configure which ones are specifically ignored from the Registered Games and Activities tabs, or use the general settings below",
  "tags": [
   "Activity",
   "Privacy",
   "Customisation"
  ],
  "settings": [
   {
    "key": "ignorePlaying",
    "type": "boolean",
    "label": "ignorePlaying",
    "description": "Ignore all playing activities (These are usually game and RPC activities)",
    "defaultValue": false
   },
   {
    "key": "ignoreStreaming",
    "type": "boolean",
    "label": "ignoreStreaming",
    "description": "Ignore all streaming activities",
    "defaultValue": false
   },
   {
    "key": "ignoreListening",
    "type": "boolean",
    "label": "ignoreListening",
    "description": "Ignore all listening activities (These are usually Spotify activities)",
    "defaultValue": false
   },
   {
    "key": "ignoreWatching",
    "type": "boolean",
    "label": "ignoreWatching",
    "description": "Ignore all watching activities",
    "defaultValue": false
   },
   {
    "key": "ignoreCompeting",
    "type": "boolean",
    "label": "ignoreCompeting",
    "description": "Ignore all competing activities (These are normally special game activities)",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "iLoveSpam",
  "name": "ILoveSpam",
  "description": "Do not hide messages from 'likely spammers'",
  "tags": [
   "Utility",
   "Chat"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "imageFilename",
  "name": "ImageFilename",
  "description": "Display the file name of images & GIFs as a tooltip when hovering over them",
  "tags": [
   "Media",
   "Utility"
  ],
  "settings": [
   {
    "key": "showFullUrl",
    "type": "boolean",
    "label": "showFullUrl",
    "description": "Show the full URL of the image instead of just the file name. Always enabled for GIFs because they usually have no meaningful file name",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "imageLink",
  "name": "ImageLink",
  "description": "Never hide image links in messages, even if it's the only content",
  "tags": [
   "Media",
   "Appearance"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "imageZoom",
  "name": "ImageZoom",
  "description": "Lets you zoom in to images and gifs. Use scroll wheel to zoom in and shift + scroll wheel to increase lens radius / size",
  "tags": [
   "Media",
   "Utility"
  ],
  "settings": [
   {
    "key": "saveZoomValues",
    "type": "boolean",
    "label": "saveZoomValues",
    "description": "Whether to save zoom and lens size values",
    "defaultValue": true
   },
   {
    "key": "invertScroll",
    "type": "boolean",
    "label": "invertScroll",
    "description": "Invert scroll",
    "defaultValue": true
   },
   {
    "key": "nearestNeighbour",
    "type": "boolean",
    "label": "nearestNeighbour",
    "description": "Use Nearest Neighbour Interpolation when scaling images",
    "defaultValue": false
   },
   {
    "key": "square",
    "type": "boolean",
    "label": "square",
    "description": "Make the lens square",
    "defaultValue": false
   },
   {
    "key": "zoom",
    "type": "number",
    "label": "zoom",
    "description": "Zoom of the lens",
    "defaultValue": 2
   },
   {
    "key": "size",
    "type": "number",
    "label": "size",
    "description": "Radius / Size of the lens",
    "defaultValue": 100
   },
   {
    "key": "zoomSpeed",
    "type": "number",
    "label": "zoomSpeed",
    "description": "How fast the zoom / lens size changes",
    "defaultValue": 0.5
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "implicitRelationships",
  "name": "ImplicitRelationships",
  "description": "Shows your implicit relationships in the Friends tab.",
  "tags": [
   "Friends",
   "Servers"
  ],
  "settings": [
   {
    "key": "sortByAffinity",
    "type": "boolean",
    "label": "sortByAffinity",
    "description": "Whether to sort implicit relationships by their affinity to you.",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "ircColors",
  "name": "IrcColors",
  "description": "Makes username colors in chat unique, like in IRC clients",
  "tags": [
   "Appearance",
   "Customisation"
  ],
  "settings": [
   {
    "key": "lightness",
    "type": "number",
    "label": "lightness",
    "description": "Lightness, in %. Change if the colors are too light or too dark",
    "defaultValue": 70,
    "min": 0,
    "max": 100
   },
   {
    "key": "saturation",
    "type": "number",
    "label": "saturation",
    "description": "Saturation, in %. Change if the colors are too vibrant or dull",
    "defaultValue": 100,
    "min": 0,
    "max": 100
   },
   {
    "key": "seed",
    "type": "string",
    "label": "seed",
    "description": "Changing this will shuffle everyone's username color to a new color",
    "defaultValue": ""
   },
   {
    "key": "memberListColors",
    "type": "boolean",
    "label": "memberListColors",
    "description": "Replace role colors in the member list",
    "defaultValue": true
   },
   {
    "key": "applyColorOnlyToUsersWithoutColor",
    "type": "boolean",
    "label": "applyColorOnlyToUsersWithoutColor",
    "description": "Apply colors only to users who don't have a predefined color",
    "defaultValue": false
   },
   {
    "key": "applyColorOnlyInDms",
    "type": "boolean",
    "label": "Apply Color Only In DMs",
    "description": "Apply colors only in direct messages; do not apply colors in servers.",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "jumpToTop",
  "name": "JumpToTop",
  "description": "Adds a button to jump to the first message in a channel",
  "tags": [
   "Chat",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "keepCurrentChannel",
  "name": "KeepCurrentChannel",
  "description": "Attempt to navigate to the channel you were in before switching accounts or loading Discord.",
  "tags": [
   "Utility",
   "Organisation"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "loadingQuotes",
  "name": "LoadingQuotes",
  "description": "Replace Discords loading quotes",
  "tags": [
   "Appearance",
   "Fun",
   "Customisation"
  ],
  "settings": [
   {
    "key": "replaceEvents",
    "type": "boolean",
    "label": "replaceEvents",
    "description": "Should this plugin also apply during events with special event themed quotes? (e.g. Halloween)",
    "defaultValue": true
   },
   {
    "key": "enablePluginPresetQuotes",
    "type": "boolean",
    "label": "enablePluginPresetQuotes",
    "description": "Enable the quotes preset by this plugin",
    "defaultValue": true
   },
   {
    "key": "enableDiscordPresetQuotes",
    "type": "boolean",
    "label": "enableDiscordPresetQuotes",
    "description": "Enable Discord's preset quotes (including event quotes, during events)",
    "defaultValue": false
   },
   {
    "key": "additionalQuotes",
    "type": "string",
    "label": "additionalQuotes",
    "description": "Additional custom quotes to possibly appear, separated by the below delimiter",
    "defaultValue": ""
   },
   {
    "key": "additionalQuotesDelimiter",
    "type": "string",
    "label": "additionalQuotesDelimiter",
    "description": "Delimiter for additional quotes",
    "defaultValue": "|"
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "memberCount",
  "name": "MemberCount",
  "description": "Shows the number of online members, total members, and users in voice channels on the server - in the member list and tooltip.",
  "tags": [
   "Servers",
   "Utility"
  ],
  "settings": [
   {
    "key": "toolTip",
    "type": "boolean",
    "label": "toolTip",
    "description": "Show member count on the server tooltip",
    "defaultValue": true
   },
   {
    "key": "memberList",
    "type": "boolean",
    "label": "memberList",
    "description": "Show member count in the member list",
    "defaultValue": true
   },
   {
    "key": "voiceActivity",
    "type": "boolean",
    "label": "voiceActivity",
    "description": "Show voice activity with member count in the member list",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "mentionAvatars",
  "name": "MentionAvatars",
  "description": "Shows user avatars and role icons inside mentions",
  "tags": [
   "Appearance",
   "Customisation"
  ],
  "settings": [
   {
    "key": "showAtSymbol",
    "type": "boolean",
    "label": "Show @ Symbol",
    "description": "Whether the the @ symbol should be displayed on user mentions",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "messageClickActions",
  "name": "MessageClickActions",
  "description": "Customize click actions on messages.",
  "tags": [
   "Chat",
   "Shortcuts"
  ],
  "settings": [
   {
    "key": "addAdditionalReacts",
    "type": "boolean",
    "label": "addAdditionalReacts",
    "description": "Also add additional configured reaction emojis",
    "defaultValue": false
   },
   {
    "key": "disableInDms",
    "type": "boolean",
    "label": "disableInDms",
    "description": "Disable all click actions in direct messages",
    "defaultValue": false
   },
   {
    "key": "disableInSystemDms",
    "type": "boolean",
    "label": "disableInSystemDms",
    "description": "Disable all click actions in system DMs",
    "defaultValue": true
   },
   {
    "key": "clickTimeout",
    "type": "number",
    "label": "clickTimeout",
    "description": "Timeout to distinguish double/triple clicks (ms)",
    "defaultValue": 300
   },
   {
    "key": "doubleClickHoldThreshold",
    "type": "number",
    "label": "doubleClickHoldThreshold",
    "description": "Max hold time for double-click actions (ms). Holding longer allows text selection",
    "defaultValue": 150
   },
   {
    "key": "deferDoubleClickForTriple",
    "type": "boolean",
    "label": "deferDoubleClickForTriple",
    "description": "Delay double-click to allow triple-click actions (disables triple-click when off)",
    "defaultValue": false
   },
   {
    "key": "selectionHoldTimeout",
    "type": "number",
    "label": "selectionHoldTimeout",
    "description": "Timeout to allow text selection (ms)",
    "defaultValue": 300
   },
   {
    "key": "quoteWithReply",
    "type": "boolean",
    "label": "quoteWithReply",
    "description": "When quoting, also reply to the message",
    "defaultValue": true
   },
   {
    "key": "useSelectionForQuote",
    "type": "boolean",
    "label": "useSelectionForQuote",
    "description": "When quoting, use selected text if available",
    "defaultValue": false
   }
  ],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "messageLatency",
  "name": "MessageLatency",
  "description": "Displays an indicator for messages that took ≥n seconds to send",
  "tags": [
   "Chat",
   "Utility"
  ],
  "settings": [
   {
    "key": "latency",
    "type": "number",
    "label": "latency",
    "description": "Threshold in seconds for latency indicator",
    "defaultValue": 2,
    "min": 0
   },
   {
    "key": "detectDiscordKotlin",
    "type": "boolean",
    "label": "detectDiscordKotlin",
    "description": "Detect old Discord Android clients",
    "defaultValue": true
   },
   {
    "key": "showMillis",
    "type": "boolean",
    "label": "showMillis",
    "description": "Show milliseconds",
    "defaultValue": false
   },
   {
    "key": "ignoreSelf",
    "type": "boolean",
    "label": "ignoreSelf",
    "description": "Don't add indicator to your own messages",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "messageLinkEmbeds",
  "name": "MessageLinkEmbeds",
  "description": "Adds a preview to messages that link another message",
  "tags": [
   "Chat",
   "Appearance"
  ],
  "settings": [
   {
    "key": "messageBackgroundColor",
    "type": "boolean",
    "label": "messageBackgroundColor",
    "description": "Background color for messages in rich embeds",
    "defaultValue": false
   },
   {
    "key": "automodEmbeds",
    "type": "select",
    "label": "automodEmbeds",
    "description": "Use automod embeds instead of rich embeds (smaller but less info)",
    "options": [
     {
      "label": "Always use automod embeds",
      "value": "always"
     },
     {
      "label": "Prefer automod embeds, but use rich embeds if some content can't be shown",
      "value": "prefer"
     },
     {
      "label": "Never use automod embeds",
      "value": "never"
     }
    ],
    "defaultValue": "never"
   },
   {
    "key": "listMode",
    "type": "select",
    "label": "listMode",
    "description": "Whether to use ID list as blacklist or whitelist",
    "options": [
     {
      "label": "Blacklist",
      "value": "blacklist"
     },
     {
      "label": "Whitelist",
      "value": "whitelist"
     }
    ],
    "defaultValue": "blacklist"
   },
   {
    "key": "idList",
    "type": "string",
    "label": "ID List",
    "description": "Guild/channel/user IDs to blacklist or whitelist (separate with comma)",
    "defaultValue": ""
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "messageLogger",
  "name": "MessageLogger",
  "description": "Temporarily logs deleted and edited messages.",
  "tags": [
   "Chat",
   "Utility"
  ],
  "settings": [
   {
    "key": "deleteStyle",
    "type": "select",
    "label": "deleteStyle",
    "description": "The style of deleted messages",
    "options": [
     {
      "label": "Red text",
      "value": "text"
     },
     {
      "label": "Red overlay",
      "value": "overlay"
     }
    ],
    "defaultValue": "text"
   },
   {
    "key": "logDeletes",
    "type": "boolean",
    "label": "logDeletes",
    "description": "Whether to log deleted messages",
    "defaultValue": true
   },
   {
    "key": "collapseDeleted",
    "type": "boolean",
    "label": "collapseDeleted",
    "description": "Whether to collapse deleted messages, similar to blocked messages",
    "defaultValue": false
   },
   {
    "key": "logEdits",
    "type": "boolean",
    "label": "logEdits",
    "description": "Whether to log edited messages",
    "defaultValue": true
   },
   {
    "key": "logDeletedAttachments",
    "type": "boolean",
    "label": "logDeletedAttachments",
    "description": "Whether to log deleted attachments",
    "defaultValue": true
   },
   {
    "key": "inlineEdits",
    "type": "boolean",
    "label": "inlineEdits",
    "description": "Whether to display edit history as part of message content",
    "defaultValue": true
   },
   {
    "key": "ignoreBots",
    "type": "boolean",
    "label": "ignoreBots",
    "description": "Whether to ignore messages by bots",
    "defaultValue": true
   },
   {
    "key": "ignoreSelf",
    "type": "boolean",
    "label": "ignoreSelf",
    "description": "Whether to ignore messages by yourself",
    "defaultValue": false
   },
   {
    "key": "ignoreSelfEdits",
    "type": "boolean",
    "label": "ignoreSelfEdits",
    "description": "Whether to ignore edits by yourself",
    "defaultValue": false
   },
   {
    "key": "ignoreUsers",
    "type": "string",
    "label": "ignoreUsers",
    "description": "Comma-separated list of user IDs to ignore",
    "defaultValue": ""
   },
   {
    "key": "ignoreChannels",
    "type": "string",
    "label": "ignoreChannels",
    "description": "Comma-separated list of channel IDs to ignore",
    "defaultValue": ""
   },
   {
    "key": "ignoreGuilds",
    "type": "string",
    "label": "ignoreGuilds",
    "description": "Comma-separated list of guild IDs to ignore",
    "defaultValue": ""
   },
   {
    "key": "showEditDiffs",
    "type": "boolean",
    "label": "showEditDiffs",
    "description": "Show visual differences between edited message versions",
    "defaultValue": false
   },
   {
    "key": "separatedDiffs",
    "type": "boolean",
    "label": "separatedDiffs",
    "description": "Separate addition and removals in diffs for a more readable differential",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "moreQuickReactions",
  "name": "MoreQuickReactions",
  "description": "Improves the quick react buttons in the message context menu.",
  "tags": [
   "Emotes",
   "Reactions",
   "Customisation",
   "Shortcuts"
  ],
  "settings": [
   {
    "key": "reactionCount",
    "type": "number",
    "label": "reactionCount",
    "description": "Number of reactions (0-42)",
    "defaultValue": 5,
    "min": 0,
    "max": 42
   },
   {
    "key": "frequentEmojis",
    "type": "boolean",
    "label": "frequentEmojis",
    "description": "Use frequently used emojis instead of favorite emojis",
    "defaultValue": true
   },
   {
    "key": "rows",
    "type": "number",
    "label": "rows",
    "description": "Rows of quick reactions to display",
    "defaultValue": 2
   },
   {
    "key": "columns",
    "type": "number",
    "label": "columns",
    "description": "Columns of quick reactions to display",
    "defaultValue": 4
   },
   {
    "key": "compactMode",
    "type": "boolean",
    "label": "compactMode",
    "description": "Scales the buttons to 75% of their original scale, whilst increasing the inner emoji to 125% scale. Emojis will be 93.75% of the original size. Recommended to have a minimum of 5 columns",
    "defaultValue": false
   },
   {
    "key": "scroll",
    "type": "boolean",
    "label": "scroll",
    "description": "Enable scrolling the list of emojis",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "musicRichPresence",
  "name": "MusicRichPresence",
  "description": "Rich Presence for Last.FM/Listenbrainz",
  "tags": [
   "Activity",
   "Media"
  ],
  "settings": [
   {
    "key": "instanceBaseURL",
    "type": "string",
    "label": "instanceBaseURL",
    "description": "The base url of your ListenBrainz instance.",
    "defaultValue": ""
   },
   {
    "key": "instanceAPIBaseUrl",
    "type": "string",
    "label": "instanceAPIBaseUrl",
    "description": "The base url of your ListenBrainz API.",
    "defaultValue": ""
   },
   {
    "key": "apiKey",
    "type": "string",
    "label": "API Key",
    "description": "Last.fm API key. A Last.fm Pro account is required",
    "defaultValue": ""
   },
   {
    "key": "username",
    "type": "string",
    "label": "username",
    "description": "Username",
    "defaultValue": ""
   },
   {
    "key": "shareUsername",
    "type": "boolean",
    "label": "shareUsername",
    "description": "Show link to scrobbler profile",
    "defaultValue": false
   },
   {
    "key": "clickableLinks",
    "type": "boolean",
    "label": "clickableLinks",
    "description": "Make track, artist and album names clickable links",
    "defaultValue": true
   },
   {
    "key": "hideWithSpotify",
    "type": "boolean",
    "label": "hideWithSpotify",
    "description": "Hide presence if Spotify is running",
    "defaultValue": true
   },
   {
    "key": "hideWithActivity",
    "type": "boolean",
    "label": "hideWithActivity",
    "description": "Hide presence if you have any other presence",
    "defaultValue": false
   },
   {
    "key": "statusName",
    "type": "string",
    "label": "statusName",
    "description": "Custom status text. You can use the following variables: {artist} | {album} | {title}",
    "defaultValue": "some music"
   },
   {
    "key": "statusDisplayType",
    "type": "select",
    "label": "statusDisplayType",
    "description": "Show the track / artist name in the member list",
    "options": [
     {
      "label": "Don't show (shows generic listening message)",
      "value": "off"
     },
     {
      "label": "Show artist name",
      "value": "artist"
     },
     {
      "label": "Show track name",
      "value": "track"
     }
    ],
    "defaultValue": "artist"
   },
   {
    "key": "useListeningStatus",
    "type": "boolean",
    "label": "useListeningStatus",
    "description": "Show \"Listening to\" status instead of \"Playing\"",
    "defaultValue": false
   },
   {
    "key": "missingArt",
    "type": "select",
    "label": "missingArt",
    "description": "When album or album art is missing",
    "options": [
     {
      "label": "Use large scrobbler logo",
      "value": "logo"
     },
     {
      "label": "Use generic placeholder",
      "value": "placeholder"
     }
    ],
    "defaultValue": "logo"
   },
   {
    "key": "showLogo",
    "type": "boolean",
    "label": "Show Scrobbler Logo",
    "description": "Show the scrobbler service logo by the album cover",
    "defaultValue": true
   },
   {
    "key": "showAlbumCover",
    "type": "boolean",
    "label": "showAlbumCover",
    "description": "Show album cover. Disabling this will display a placeholder. Useful if your music has inappropriate art",
    "defaultValue": true
   }
  ],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "mutedServersActivityBadge",
  "name": "MutedServersActivityBadge",
  "description": "Keeps the servers activity badge visible even when server is muted.",
  "tags": [
   "Servers",
   "Appearance",
   "Activity",
   "Voice"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "mutualGroupDMs",
  "name": "MutualGroupDMs",
  "description": "Shows mutual group dms in profiles",
  "tags": [
   "Friends",
   "Appearance"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "newGuildSettings",
  "name": "NewGuildSettings",
  "description": "Automatically mute new servers and change various other settings upon joining",
  "tags": [
   "Servers",
   "Customisation"
  ],
  "settings": [
   {
    "key": "guild",
    "type": "boolean",
    "label": "guild",
    "description": "Mute Guild automatically",
    "defaultValue": true
   },
   {
    "key": "messages",
    "type": "select",
    "label": "messages",
    "description": "Server Notification Settings",
    "options": [
     {
      "label": "All messages",
      "value": 0
     },
     {
      "label": "Only @mentions",
      "value": 1
     },
     {
      "label": "Nothing",
      "value": 2
     },
     {
      "label": "Server default",
      "value": 3
     }
    ],
    "defaultValue": 3
   },
   {
    "key": "everyone",
    "type": "boolean",
    "label": "everyone",
    "description": "Suppress @everyone and @here",
    "defaultValue": true
   },
   {
    "key": "role",
    "type": "boolean",
    "label": "role",
    "description": "Suppress All Role @mentions",
    "defaultValue": true
   },
   {
    "key": "highlights",
    "type": "boolean",
    "label": "highlights",
    "description": "Suppress Highlights automatically",
    "defaultValue": true
   },
   {
    "key": "events",
    "type": "boolean",
    "label": "events",
    "description": "Mute New Events automatically",
    "defaultValue": true
   },
   {
    "key": "showAllChannels",
    "type": "boolean",
    "label": "showAllChannels",
    "description": "Show all channels automatically",
    "defaultValue": true
   },
   {
    "key": "mobilePush",
    "type": "boolean",
    "label": "mobilePush",
    "description": "Mute Mobile Push Notifications automatically",
    "defaultValue": true
   },
   {
    "key": "voiceChannels",
    "type": "boolean",
    "label": "voiceChannels",
    "description": "Hide names in Voice channels automatically",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noBlockedMessages",
  "name": "NoBlockedMessages",
  "description": "Hide all blocked/ignored messages from chat completely.",
  "tags": [
   "Accessibility",
   "Chat"
  ],
  "settings": [
   {
    "key": "alsoHideIgnoredUsers",
    "type": "boolean",
    "label": "alsoHideIgnoredUsers",
    "description": "Also hide messages from ignored users.",
    "defaultValue": true
   },
   {
    "key": "disableNotifications",
    "type": "boolean",
    "label": "disableNotifications",
    "description": "Hide new message notifications for blocked users. Always true if \"Default Hide Users\" is enabled below and the user triggering the notification is not exempted in \"Override Users\".",
    "defaultValue": false
   },
   {
    "key": "allowAutoModMessages",
    "type": "boolean",
    "label": "allowAutoModMessages",
    "description": "Allow messages sent by AutoMod to bypass filtering.",
    "defaultValue": true
   },
   {
    "key": "hideBlockedUserReplies",
    "type": "boolean",
    "label": "hideBlockedUserReplies",
    "description": "Hide replies to blocked users.",
    "defaultValue": false
   },
   {
    "key": "defaultHideUsers",
    "type": "boolean",
    "label": "defaultHideUsers",
    "description": "If enabled, messages from blocked users will be completely hidden and any messages from user IDs in the override list will be collapsed (default Discord behavior) instead. If disabled, messages from blocked users will be collapsed and any messages from user IDs in the override list will be completely hidden instead.",
    "defaultValue": true
   },
   {
    "key": "overrideUsers",
    "type": "string",
    "label": "overrideUsers",
    "description": "Comma separated list of user IDs which will be hidden or collapsed instead of the default behavior selected above.",
    "defaultValue": ""
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noDevtoolsWarning",
  "name": "NoDevtoolsWarning",
  "description": "Disables the 'HOLD UP' banner in the console. As a side effect, also prevents Discord from hiding your token, which prevents random logouts.",
  "tags": [
   "Developers",
   "Console"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noF1",
  "name": "NoF1",
  "description": "Disables F1 help bind.",
  "tags": [
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noMaskedUrlPaste",
  "name": "NoMaskedUrlPaste",
  "description": "Pasting a link while having text selected will not paste as masked URL",
  "tags": [
   "Chat",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noMiddleClickPaste",
  "name": "NoMiddleClickPaste",
  "description": "Disable Linux middle-click paste - Linux only",
  "tags": [
   "Accessibility"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noMosaic",
  "name": "NoMosaic",
  "description": "Removes Discord image mosaic",
  "tags": [
   "Media",
   "Appearance",
   "Chat"
  ],
  "settings": [
   {
    "key": "inlineVideo",
    "type": "boolean",
    "label": "inlineVideo",
    "description": "Play videos without carousel modal",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noOnboardingDelay",
  "name": "NoOnboardingDelay",
  "description": "Skips the slow and annoying onboarding delay",
  "tags": [
   "Utility",
   "Servers"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noPendingCount",
  "name": "NoPendingCount",
  "description": "Removes the ping count of incoming friend requests, message requests, and nitro offers.",
  "tags": [
   "Notifications",
   "Appearance"
  ],
  "settings": [
   {
    "key": "hideFriendRequestsCount",
    "type": "boolean",
    "label": "hideFriendRequestsCount",
    "description": "Hide incoming friend requests count",
    "defaultValue": true
   },
   {
    "key": "hideMessageRequestsCount",
    "type": "boolean",
    "label": "hideMessageRequestsCount",
    "description": "Hide message requests count",
    "defaultValue": true
   },
   {
    "key": "hidePremiumOffersCount",
    "type": "boolean",
    "label": "hidePremiumOffersCount",
    "description": "Hide nitro offers count",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noProfileThemes",
  "name": "NoProfileThemes",
  "description": "Completely removes Nitro profile themes from everyone but yourself",
  "tags": [
   "Appearance"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noReplyMention",
  "name": "NoReplyMention",
  "description": "Disables reply pings by default",
  "tags": [
   "Chat",
   "Notifications"
  ],
  "settings": [
   {
    "key": "userList",
    "type": "string",
    "label": "userList",
    "description": "List of user ids to allow or exempt pings for (separated by commas or spaces)",
    "defaultValue": "1234567890123445,1234567890123445"
   },
   {
    "key": "roleList",
    "type": "string",
    "label": "roleList",
    "description": "List of role ids to allow or exempt pings for (separated by commas or spaces)",
    "defaultValue": "1234567890123445,1234567890123445"
   },
   {
    "key": "shouldPingListed",
    "type": "select",
    "label": "shouldPingListed",
    "description": "Behaviour",
    "options": [
     {
      "label": "Do not ping the listed users / roles",
      "value": false
     },
     {
      "label": "Only ping the listed users / roles",
      "value": true
     }
    ],
    "defaultValue": true
   },
   {
    "key": "inverseShiftReply",
    "type": "boolean",
    "label": "inverseShiftReply",
    "description": "Invert Discord's shift replying behaviour (enable to make shift reply mention user)",
    "defaultValue": false
   },
   {
    "key": "dmMentionToggle",
    "type": "boolean",
    "label": "dmMentionToggle",
    "description": "Show the reply mention toggle in DMs and group DMs",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noServerEmojis",
  "name": "NoServerEmojis",
  "description": "Do not show server emojis in the autocomplete menu.",
  "tags": [
   "Emotes",
   "Servers"
  ],
  "settings": [
   {
    "key": "shownEmojis",
    "type": "select",
    "label": "shownEmojis",
    "description": "The types of emojis to show in the autocomplete menu.",
    "options": [
     {
      "label": "Only unicode emojis",
      "value": "onlyUnicode"
     },
     {
      "label": "Unicode emojis and server emojis from current server",
      "value": "currentServer"
     },
     {
      "label": "Unicode emojis and all server emojis (Discord default)",
      "value": "all"
     }
    ],
    "defaultValue": "onlyUnicode"
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noSystemBadge.discordDesktop",
  "name": "NoSystemBadge",
  "description": "Disables the taskbar and system tray unread count badge.",
  "tags": [
   "Notifications",
   "Appearance"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "notificationVolume",
  "name": "NotificationVolume",
  "description": "Save your ears and set a separate volume for notifications and in-app sounds",
  "tags": [
   "Notifications",
   "Voice"
  ],
  "settings": [
   {
    "key": "notificationVolume",
    "type": "number",
    "label": "notificationVolume",
    "description": "Notification volume",
    "defaultValue": 100
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noTypingAnimation",
  "name": "NoTypingAnimation",
  "description": "Disables the CPU-intensive typing dots animation",
  "tags": [
   "Appearance"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "noUnblockToJump",
  "name": "NoUnblockToJump",
  "description": "Allows you to jump to messages of blocked or ignored users and likely spammers without unblocking them",
  "tags": [
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "onePingPerDM",
  "name": "OnePingPerDM",
  "description": "If unread messages are sent by a user in DMs multiple times, you'll only receive one audio ping. Read the messages to reset the limit",
  "tags": [
   "Notifications",
   "Customisation"
  ],
  "settings": [
   {
    "key": "channelToAffect",
    "type": "select",
    "label": "channelToAffect",
    "description": "Select the type of DM for the plugin to affect",
    "options": [
     {
      "label": "Both",
      "value": "both_dms"
     },
     {
      "label": "User DMs",
      "value": "user_dm"
     },
     {
      "label": "Group DMs",
      "value": "group_dm"
     }
    ],
    "defaultValue": "both_dms"
   },
   {
    "key": "allowMentions",
    "type": "boolean",
    "label": "allowMentions",
    "description": "Receive audio pings for @mentions",
    "defaultValue": false
   },
   {
    "key": "allowEveryone",
    "type": "boolean",
    "label": "allowEveryone",
    "description": "Receive audio pings for @everyone and @here in group DMs",
    "defaultValue": false
   },
   {
    "key": "ignoreUsers",
    "type": "string",
    "label": "ignoreUsers",
    "description": "User IDs (comma + space) whose pings should NEVER be throttled",
    "defaultValue": ""
   },
   {
    "key": "alwaysPlaySound",
    "type": "boolean",
    "label": "alwaysPlaySound",
    "description": "Play the message notification sound even when its disabled",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "openInApp",
  "name": "OpenInApp",
  "description": "Open links in their respective apps instead of your browser",
  "tags": [
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "overrideForumDefaults",
  "name": "OverrideForumDefaults",
  "description": "Allows you to override default forum layout/sort order. you can still change it on a per-channel basis",
  "tags": [
   "Servers",
   "Organisation",
   "Customisation"
  ],
  "settings": [
   {
    "key": "defaultLayout",
    "type": "select",
    "label": "defaultLayout",
    "description": "Which layout to use as default",
    "options": [
     {
      "label": "List",
      "value": 1
     },
     {
      "label": "Gallery",
      "value": 2
     }
    ],
    "defaultValue": 1
   },
   {
    "key": "defaultSortOrder",
    "type": "select",
    "label": "defaultSortOrder",
    "description": "Which sort order to use as default",
    "options": [
     {
      "label": "Recently Active",
      "value": 0
     },
     {
      "label": "Date Posted",
      "value": 1
     }
    ],
    "defaultValue": 0
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "pauseInvitesForever",
  "name": "PauseInvitesForever",
  "description": "Brings back the option to pause invites indefinitely that stupit Discord removed.",
  "tags": [
   "Servers"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "permissionFreeWill",
  "name": "PermissionFreeWill",
  "description": "Disables the client-side restrictions for channel permission management.",
  "tags": [
   "Servers",
   "Roles"
  ],
  "settings": [
   {
    "key": "lockout",
    "type": "boolean",
    "label": "lockout",
    "description": "Bypass the permission lockout prevention (\"Pretty sure you don't want to do this\")",
    "defaultValue": true
   },
   {
    "key": "onboarding",
    "type": "boolean",
    "label": "onboarding",
    "description": "Bypass the onboarding requirements (\"Making this change will make your server incompatible [...]\")",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "permissionsViewer",
  "name": "PermissionsViewer",
  "description": "View the permissions a user or channel has, and the roles of a server",
  "tags": [
   "Servers",
   "Roles",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "petpet",
  "name": "PetPet",
  "description": "Adds a /petpet slash command to create headpet gifs from any image",
  "tags": [
   "Fun",
   "Commands"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "pictureInPicture",
  "name": "PictureInPicture",
  "description": "Adds picture in picture to videos (next to the Download button)",
  "tags": [
   "Media",
   "Utility"
  ],
  "settings": [
   {
    "key": "loop",
    "type": "boolean",
    "label": "loop",
    "description": "Whether to make the PiP video loop or not",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "pinDms",
  "name": "PinDMs",
  "description": "Allows you to pin private channels to the top of your DM list. To pin/unpin or re-order pins, right click DMs",
  "tags": [
   "Friends",
   "Organisation"
  ],
  "settings": [
   {
    "key": "canCollapseDmSection",
    "type": "boolean",
    "label": "Can Collapse DM Section",
    "description": "Allow uncategorised DMs section to be collapsable",
    "defaultValue": false
   },
   {
    "key": "dmSectionCollapsed",
    "type": "boolean",
    "label": "DM Section Collapsed",
    "description": "Collapse DM section",
    "defaultValue": false
   },
   {
    "key": "friendsSidebarGroupDms",
    "type": "boolean",
    "label": "friendsSidebarGroupDms",
    "description": "Show pinned group DMs in the friends sidebar.",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": true,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "plainFolderIcon",
  "name": "PlainFolderIcon",
  "description": "Dont show the small guild icons in folders",
  "tags": [
   "Appearance",
   "Customisation"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "platformIndicators",
  "name": "PlatformIndicators",
  "description": "Adds platform indicators (Desktop, Mobile, Web...) to users",
  "tags": [
   "Appearance"
  ],
  "settings": [
   {
    "key": "list",
    "type": "boolean",
    "label": "list",
    "description": "Show indicators in the member list",
    "defaultValue": true
   },
   {
    "key": "profiles",
    "type": "boolean",
    "label": "profiles",
    "description": "Show indicators in user profiles",
    "defaultValue": true
   },
   {
    "key": "messages",
    "type": "boolean",
    "label": "messages",
    "description": "Show indicators inside messages",
    "defaultValue": true
   },
   {
    "key": "colorMobileIndicator",
    "type": "boolean",
    "label": "colorMobileIndicator",
    "description": "Whether to make the mobile indicator match the color of the user status.",
    "defaultValue": true
   },
   {
    "key": "showBots",
    "type": "boolean",
    "label": "showBots",
    "description": "Whether to show platform indicators on bots",
    "defaultValue": false
   },
   {
    "key": "ConsoleIcon",
    "type": "select",
    "label": "ConsoleIcon",
    "description": "What console icon to use",
    "options": [
     {
      "label": "Equicord",
      "value": "equicord"
     },
     {
      "label": "Suncord",
      "value": "suncord"
     },
     {
      "label": "Vencord",
      "value": "vencord"
     }
    ],
    "defaultValue": "equicord"
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "previewMessage",
  "name": "PreviewMessage",
  "description": "Lets you preview your message before sending it.",
  "tags": [
   "Chat",
   "Utility"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "quickMention",
  "name": "QuickMention",
  "description": "Adds a quick mention button to the message actions bar",
  "tags": [
   "Chat",
   "Shortcuts"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "quickReply",
  "name": "QuickReply",
  "description": "Reply to (ctrl + up/down) and edit (ctrl + shift + up/down) messages via keybinds",
  "tags": [
   "Chat",
   "Shortcuts"
  ],
  "settings": [
   {
    "key": "ignoreBlockedAndIgnored",
    "type": "boolean",
    "label": "ignoreBlockedAndIgnored",
    "description": "Ignore messages by blocked/ignored users when navigating",
    "defaultValue": true
   }
  ],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "reactErrorDecoder",
  "name": "ReactErrorDecoder",
  "description": "Replaces \"Minified React Error\" with the actual error.",
  "tags": [
   "Developers"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "readAllNotificationsButton",
  "name": "ReadAllNotificationsButton",
  "description": "Read all server notifications with a single button click!",
  "tags": [
   "Notifications",
   "Shortcuts"
  ],
  "settings": [
   {
    "key": "compact",
    "type": "boolean",
    "label": "compact",
    "description": "Show a small text button instead of a server list icon",
    "defaultValue": false
   }
  ],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "relationshipNotifier",
  "name": "RelationshipNotifier",
  "description": "Notifies you when a friend, group chat, or server removes you.",
  "tags": [
   "Friends",
   "Notifications"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "replaceGoogleSearch",
  "name": "ReplaceGoogleSearch",
  "description": "Replaces the Google search with different Engine(s)",
  "tags": [
   "Utility",
   "Customisation"
  ],
  "settings": [
   {
    "key": "customEngineName",
    "type": "string",
    "label": "customEngineName",
    "description": "Name of the custom search engine",
    "defaultValue": ""
   },
   {
    "key": "customEngineURL",
    "type": "string",
    "label": "Custom Engine URL",
    "description": "The URL of your Engine",
    "defaultValue": ""
   }
  ],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "replyTimestamp",
  "name": "ReplyTimestamp",
  "description": "Shows a timestamp on replied-message previews",
  "tags": [
   "Chat",
   "Appearance"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "revealAllSpoilers",
  "name": "RevealAllSpoilers",
  "description": "Reveal all spoilers in a message by Ctrl-clicking a spoiler, or in the chat with Ctrl+Shift-click",
  "tags": [
   "Accessibility",
   "Chat",
   "Shortcuts",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "reverseImageSearch",
  "name": "ReverseImageSearch",
  "description": "Adds ImageSearch to image context menus",
  "tags": [
   "Media",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "reviewDB",
  "name": "ReviewDB",
  "description": "Review other users (Adds a new settings to profiles)",
  "tags": [
   "Friends",
   "Servers"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "roleColorEverywhere",
  "name": "RoleColorEverywhere",
  "description": "Adds the top role color anywhere possible",
  "tags": [
   "Roles",
   "Appearance"
  ],
  "settings": [
   {
    "key": "chatMentions",
    "type": "boolean",
    "label": "chatMentions",
    "description": "Show role colors in chat mentions (including in the message box)",
    "defaultValue": true
   },
   {
    "key": "memberList",
    "type": "boolean",
    "label": "memberList",
    "description": "Show role colors in member list role headers",
    "defaultValue": true
   },
   {
    "key": "voiceUsers",
    "type": "boolean",
    "label": "voiceUsers",
    "description": "Show role colors in the voice chat user list",
    "defaultValue": true
   },
   {
    "key": "reactorsList",
    "type": "boolean",
    "label": "reactorsList",
    "description": "Show role colors in the reactors list",
    "defaultValue": true
   },
   {
    "key": "pollResults",
    "type": "boolean",
    "label": "pollResults",
    "description": "Show role colors in the poll results",
    "defaultValue": true
   },
   {
    "key": "colorChatMessages",
    "type": "boolean",
    "label": "colorChatMessages",
    "description": "Color chat messages based on the author's role color",
    "defaultValue": false
   },
   {
    "key": "messageSaturation",
    "type": "number",
    "label": "messageSaturation",
    "description": "Intensity of message coloring.",
    "defaultValue": 30
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "secretRingTone",
  "name": "SecretRingToneEnabler",
  "description": "Always play the secret version of the discord ringtone (except during special ringtone events)",
  "tags": [
   "Notifications",
   "Fun"
  ],
  "settings": [
   {
    "key": "onlySnow",
    "type": "boolean",
    "label": "onlySnow",
    "description": "Only play the Snow Halation Theme",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "sendTimestamps",
  "name": "SendTimestamps",
  "description": "Send timestamps easily via chat box button & text shortcuts. Read the extended description!",
  "tags": [
   "Chat",
   "Commands"
  ],
  "settings": [
   {
    "key": "replaceMessageContents",
    "type": "boolean",
    "label": "replaceMessageContents",
    "description": "Replace timestamps in message contents",
    "defaultValue": true
   }
  ],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "serverInfo",
  "name": "ServerInfo",
  "description": "Allows you to view info about a server",
  "tags": [
   "Servers",
   "Utility"
  ],
  "settings": [
   {
    "key": "sorting",
    "type": "select",
    "label": "sorting",
    "description": "Username or if applicable Display Name",
    "options": [
     {
      "label": "Username",
      "value": "username"
     },
     {
      "label": "Display Name",
      "value": "displayname"
     },
     {
      "label": "Dont Sort",
      "value": "none"
     }
    ],
    "defaultValue": "displayname"
   }
  ],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "serverListIndicators",
  "name": "ServerListIndicators",
  "description": "Add online friend count or server count in the server list",
  "tags": [
   "Servers",
   "Appearance"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "shikiCodeblocks.desktop",
  "name": "ShikiCodeblocks",
  "description": "Brings vscode-style codeblocks into Discord, powered by Shiki",
  "tags": [
   "Appearance",
   "Chat",
   "Customisation"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": true,
  "hasStop": true,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "showAllMessageButtons",
  "name": "ShowAllMessageButtons",
  "description": "Always show all message buttons no matter if you are holding the shift key or not.",
  "tags": [
   "Chat",
   "Utility"
  ],
  "settings": [
   {
    "key": "noShiftDelete",
    "type": "boolean",
    "label": "noShiftDelete",
    "description": "Remove requirement to hold shift for deleting a message.",
    "defaultValue": true
   },
   {
    "key": "noShiftPin",
    "type": "boolean",
    "label": "noShiftPin",
    "description": "Remove requirement to hold shift for pinning a message.",
    "defaultValue": true
   },
   {
    "key": "noQuickReacts",
    "type": "boolean",
    "label": "noQuickReacts",
    "description": "Hide quick reacts. By default, showing the full menu hides quick react buttons.",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "showConnections",
  "name": "ShowConnections",
  "description": "Show connected accounts in user popouts and the DM sidebar",
  "tags": [
   "Friends",
   "Appearance"
  ],
  "settings": [
   {
    "key": "iconSize",
    "type": "number",
    "label": "iconSize",
    "description": "Icon size (px)",
    "defaultValue": 32,
    "min": 1
   },
   {
    "key": "showGithubOrgs",
    "type": "boolean",
    "label": "showGithubOrgs",
    "description": "Show GitHub organizations the user is a member of",
    "defaultValue": true
   },
   {
    "key": "showOnModal",
    "type": "boolean",
    "label": "showOnModal",
    "description": "Show connected accounts in the full-size profile modal",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "showHiddenChannels",
  "name": "ShowHiddenChannels",
  "description": "Shows hidden channels. Discord heavily limited this functionality. More info in the plugin settings.",
  "tags": [
   "Servers",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "showHiddenThings",
  "name": "ShowHiddenThings",
  "description": "Displays various hidden & moderator-only things regardless of permissions.",
  "tags": [
   "Servers",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "showMeYourName",
  "name": "ShowMeYourName",
  "description": "Display any permutation of custom nicknames, friend nicknames, server nicknames, display names, and usernames in chat.",
  "tags": [
   "Appearance",
   "Customisation"
  ],
  "settings": [
   {
    "key": "messages",
    "type": "boolean",
    "label": "messages",
    "description": "Display custom name format in messages.",
    "defaultValue": true
   },
   {
    "key": "replies",
    "type": "boolean",
    "label": "replies",
    "description": "Display custom name format in replies.",
    "defaultValue": true
   },
   {
    "key": "mentions",
    "type": "boolean",
    "label": "mentions",
    "description": "Display custom name format in mentions.",
    "defaultValue": true
   },
   {
    "key": "typingIndicator",
    "type": "boolean",
    "label": "typingIndicator",
    "description": "Display the first available name listed in your custom name format in the typing indicator.",
    "defaultValue": true
   },
   {
    "key": "memberList",
    "type": "boolean",
    "label": "memberList",
    "description": "Display the first available name listed in your custom name format in the members list, DMs list, friends list, and Active Now.",
    "defaultValue": true
   },
   {
    "key": "searchAutocomplete",
    "type": "boolean",
    "label": "searchAutocomplete",
    "description": "Display the first available name listed in your custom name format in mention and search autocomplete.",
    "defaultValue": true
   },
   {
    "key": "profilePopout",
    "type": "boolean",
    "label": "profilePopout",
    "description": "Display the first available name listed in your custom name format in profile popouts.",
    "defaultValue": true
   },
   {
    "key": "voiceChannels",
    "type": "boolean",
    "label": "voiceChannels",
    "description": "Display the first available name listed in your custom name format in voice channels.",
    "defaultValue": true
   },
   {
    "key": "reactions",
    "type": "boolean",
    "label": "reactions",
    "description": "Display the first available name listed in your custom name format in reaction tooltips, and the full name in reaction popouts.",
    "defaultValue": true
   },
   {
    "key": "styleDirectMessagesList",
    "type": "boolean",
    "label": "styleDirectMessagesList",
    "description": "Show display name effects on unselected entries without requiring hover. Selected and hovered entries are still styled when disabled.",
    "defaultValue": true
   },
   {
    "key": "styleDirectMessagesMessages",
    "type": "boolean",
    "label": "styleDirectMessagesMessages",
    "description": "Show display name effects on message authors without requiring hover. Hovered names are still styled when disabled.",
    "defaultValue": true
   },
   {
    "key": "styleFriendsList",
    "type": "boolean",
    "label": "styleFriendsList",
    "description": "Show display name effects without requiring hover. Hovered entries are still styled when disabled.",
    "defaultValue": true
   },
   {
    "key": "styleActiveNow",
    "type": "boolean",
    "label": "styleActiveNow",
    "description": "Show display name effects without requiring hover. Hovered entries are still styled when disabled.",
    "defaultValue": true
   },
   {
    "key": "discriminators",
    "type": "boolean",
    "label": "discriminators",
    "description": "Append discriminators to usernames for bots. Discriminators were deprecated for users, but are still used for bots. By default, a bot's username is equivalent to a user's global name, therefore multiple bots can have the same username. Appending discriminators makes them unique again.",
    "defaultValue": true
   },
   {
    "key": "hideDefaultAtSign",
    "type": "boolean",
    "label": "hideDefaultAtSign",
    "description": "Hide the default \"@\" symbol before the name in mentions and replies. Only applied if either feature is enabled.",
    "defaultValue": false
   },
   {
    "key": "truncateAllNamesWithStreamerMode",
    "type": "boolean",
    "label": "truncateAllNamesWithStreamerMode",
    "description": "Truncate all names, not just usernames, while in Streamer Mode.",
    "defaultValue": true
   },
   {
    "key": "removeDuplicates",
    "type": "boolean",
    "label": "removeDuplicates",
    "description": "If any of the names are equivalent, remove them, leaving only the unique names.",
    "defaultValue": true
   },
   {
    "key": "ignoreFonts",
    "type": "boolean",
    "label": "ignoreFonts",
    "description": "For the non-primary names, use Discord's default fonts regardless of the user's custom nitro font.",
    "defaultValue": false
   },
   {
    "key": "ignoreEffects",
    "type": "boolean",
    "label": "ignoreEffects",
    "description": "For non-primary names, use only the primary role color and omit display name effects.",
    "defaultValue": true
   },
   {
    "key": "animateEffects",
    "type": "boolean",
    "label": "animateEffects",
    "description": "Animate role gradients and display name effects on non-primary names. This is disabled by \"Ignore Effects\" and reduced motion.",
    "defaultValue": false
   },
   {
    "key": "alwaysAnimateEffects",
    "type": "boolean",
    "label": "Always Animate Effects",
    "description": "Force display name effects to animate when they would already be visible, even without hover.",
    "defaultValue": false
   },
   {
    "key": "gradientGlow",
    "type": "boolean",
    "label": "gradientGlow",
    "description": "Add a glow to animated user gradients the same way server role gradients glow.",
    "defaultValue": true
   },
   {
    "key": "nameSeparator",
    "type": "string",
    "label": "nameSeparator",
    "description": "The separator to use between names. The default is a single space.",
    "defaultValue": " "
   },
   {
    "key": "friendNameOnlyInDirectMessages",
    "type": "boolean",
    "label": "friendNameOnlyInDirectMessages",
    "description": "Only display friend names when in DMs, and not in servers.",
    "defaultValue": false
   },
   {
    "key": "customNameOnlyInDirectMessages",
    "type": "boolean",
    "label": "customNameOnlyInDirectMessages",
    "description": "Only display custom names when in DMs, and not in servers.",
    "defaultValue": false
   },
   {
    "key": "includedNames",
    "type": "string",
    "label": "includedNames",
    "description": "The order to display usernames, display names, nicknames, friend names, and custom names. Use the following placeholders: {user}, {display}, {nick}, {friend}, {custom}. You can provide multiple name options to use as fallbacks if one is unavailable by separating them with commas as such: {custom, friend, nick}. You can have up to three prefixes and three suffixes per name.",
    "defaultValue": "{custom, friend, nick} [{display}] (@{user})"
   },
   {
    "key": "customNameColor",
    "type": "string",
    "label": "customNameColor",
    "description": "The color to use for the custom name you assigned a user if it's not the first displayed. Accepts any valid CSS input. Use \"Role\" to follow the user's top role colors, nitro effect colors, or IRCColors color if enabled. Use \"Role+-#\" to adjust the brightness by that percentage (ex: \"Role+15\")",
    "defaultValue": "Role-25"
   },
   {
    "key": "friendNameColor",
    "type": "string",
    "label": "friendNameColor",
    "description": "The color to use for a friend's nickname if it's not the first displayed. Accepts any valid CSS input. Use \"Role\" to follow the user's top role colors, nitro effect colors, or IRCColors color if enabled. Use \"Role+-#\" to adjust the brightness by that percentage (ex: \"Role+15\")",
    "defaultValue": "Role-25"
   },
   {
    "key": "nicknameColor",
    "type": "string",
    "label": "nicknameColor",
    "description": "The color to use for the nickname if it's not the first displayed. Accepts any valid CSS input. Use \"Role\" to follow the user's top role colors, nitro effect colors, or IRCColors color if enabled. Use \"Role+-#\" to adjust the brightness by that percentage (ex: \"Role+15\")",
    "defaultValue": "Role-25"
   },
   {
    "key": "displayNameColor",
    "type": "string",
    "label": "displayNameColor",
    "description": "The color to use for the display name if it's not the first displayed. Accepts any valid CSS input. Use \"Role\" to follow the user's top role colors, nitro effect colors, or IRCColors color if enabled. Use \"Role+-#\" to adjust the brightness by that percentage (ex: \"Role+15\")",
    "defaultValue": "Role-25"
   },
   {
    "key": "usernameColor",
    "type": "string",
    "label": "usernameColor",
    "description": "The color to use for the username if it's not the first displayed. Accepts any valid CSS input. Use \"Role\" to follow the user's top role colors, nitro effect colors, or IRCColors color if enabled. Use \"Role+-#\" to adjust the brightness by that percentage (ex: \"Role+15\")",
    "defaultValue": "Role-25"
   },
   {
    "key": "triggerNameRerender",
    "type": "boolean",
    "label": "triggerNameRerender",
    "description": "Trigger a name rerender by toggling this setting.",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "showTimeoutDuration",
  "name": "ShowTimeoutDuration",
  "description": "Shows how much longer a user's timeout will last, either in the timeout icon tooltip or next to it",
  "tags": [
   "Servers",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "silentMessageToggle",
  "name": "SilentMessageToggle",
  "description": "Adds a button to the chat bar to toggle sending a silent message.",
  "tags": [
   "Chat",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "silentTyping",
  "name": "SilentTyping",
  "description": "Hide that you are typing",
  "tags": [
   "Chat",
   "Privacy"
  ],
  "settings": [
   {
    "key": "enabledGlobally",
    "type": "boolean",
    "label": "enabledGlobally",
    "description": "Toggle functionality of your own typing indicator globally.",
    "defaultValue": true
   },
   {
    "key": "hideChatBoxTypingIndicators",
    "type": "boolean",
    "label": "hideChatBoxTypingIndicators",
    "description": "Hide other users' typing indicators from above the chat bar.",
    "defaultValue": false
   },
   {
    "key": "hideMembersListTypingIndicators",
    "type": "boolean",
    "label": "hideMembersListTypingIndicators",
    "description": "Hide other users' typing indicators from the members list.",
    "defaultValue": false
   },
   {
    "key": "hideDmListTypingIndicators",
    "type": "boolean",
    "label": "hideDmListTypingIndicators",
    "description": "Hide typing indicators on conversations in the Direct Messages list.",
    "defaultValue": false
   },
   {
    "key": "chatIcon",
    "type": "boolean",
    "label": "chatIcon",
    "description": "Show an icon in the chat bar for modifying the plugin on the go.",
    "defaultValue": true
   },
   {
    "key": "chatIconLeftClickAction",
    "type": "select",
    "label": "chatIconLeftClickAction",
    "description": "What to do when left clicking the chat icon.",
    "options": [
     {
      "label": "Toggle Typing Globally",
      "value": "global"
     },
     {
      "label": "Toggle Typing in Channel",
      "value": "channel"
     },
     {
      "label": "Toggle Typing in Guild",
      "value": "guild"
     },
     {
      "label": "Open Plugin Settings",
      "value": "settings"
     }
    ],
    "defaultValue": "channel"
   },
   {
    "key": "chatIconMiddleClickAction",
    "type": "select",
    "label": "chatIconMiddleClickAction",
    "description": "What to do when middle clicking the chat icon.",
    "options": [
     {
      "label": "Toggle Typing Globally",
      "value": "global"
     },
     {
      "label": "Toggle Typing in Channel",
      "value": "channel"
     },
     {
      "label": "Toggle Typing in Guild",
      "value": "guild"
     },
     {
      "label": "Open Plugin Settings",
      "value": "settings"
     }
    ],
    "defaultValue": "settings"
   },
   {
    "key": "chatIconRightClickAction",
    "type": "select",
    "label": "chatIconRightClickAction",
    "description": "What to do when right clicking the chat icon.",
    "options": [
     {
      "label": "Toggle Typing Globally",
      "value": "global"
     },
     {
      "label": "Toggle Typing in Channel",
      "value": "channel"
     },
     {
      "label": "Toggle Typing in Guild",
      "value": "guild"
     },
     {
      "label": "Open Plugin Settings",
      "value": "settings"
     }
    ],
    "defaultValue": "global"
   },
   {
    "key": "chatContextMenu",
    "type": "boolean",
    "label": "chatContextMenu",
    "description": "Show a dropdown in the chat context menu to modify plugin settings on the go.",
    "defaultValue": true
   },
   {
    "key": "defaultHidden",
    "type": "boolean",
    "label": "defaultHidden",
    "description": "If enabled, the plugin will hide your typing from others in any DMs/channels/guilds not listed in \"Disabled Locations\" below. If disabled, the plugin will show your typing to others for any DMs/channels/guilds not listed in \"Enabled Locations\" below.",
    "defaultValue": true
   },
   {
    "key": "alwaysEnableInActiveVoiceChat",
    "type": "boolean",
    "label": "alwaysEnableInActiveVoiceChat",
    "description": "Always allow your typing indicator to show when typing in a voice channel you are connected to.",
    "defaultValue": false
   },
   {
    "key": "temporaryEnableThresholdServers",
    "type": "number",
    "label": "temporaryEnableThresholdServers",
    "description": "Temporarily allow your typing indicator to show for this many seconds after sending a message in a server channel. If the typing indicator is already visible in the channel, this setting will have no effect.",
    "defaultValue": 0
   },
   {
    "key": "temporaryEnableThresholdDirectMessages",
    "type": "number",
    "label": "temporaryEnableThresholdDirectMessages",
    "description": "Temporarily allow your typing indicator to show for this many seconds after sending a message in a DM or Group DM. If the typing indicator is already visible in the channel, this setting will have no effect.",
    "defaultValue": 0
   },
   {
    "key": "enabledLocations",
    "type": "string",
    "label": "enabledLocations",
    "description": "Enable functionality for these IDs. Accepts a comma separated list of DM IDs, channel IDs, and guild IDs. Only used if \"Default Hidden\" is disabled.",
    "defaultValue": ""
   },
   {
    "key": "disabledLocations",
    "type": "string",
    "label": "disabledLocations",
    "description": "Disable functionality for these IDs. Accepts a comma separated list of DM IDs, channel IDs, and guild IDs. Only used if \"Default Hidden\" is enabled.",
    "defaultValue": ""
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "sortFriendRequests",
  "name": "SortFriends",
  "description": "Sorts friend requests by date of receipt",
  "tags": [
   "Friends",
   "Organisation"
  ],
  "settings": [
   {
    "key": "showDates",
    "type": "boolean",
    "label": "showDates",
    "description": "Show dates on friend requests",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "spotifyCrack",
  "name": "SpotifyCrack",
  "description": "Free listen along, no auto-pausing in voice chat, and allows activity to continue playing when idling",
  "tags": [
   "Media",
   "Utility",
   "Activity"
  ],
  "settings": [
   {
    "key": "noSpotifyAutoPause",
    "type": "boolean",
    "label": "noSpotifyAutoPause",
    "description": "Disable Spotify auto-pause",
    "defaultValue": true
   },
   {
    "key": "keepSpotifyActivityOnIdle",
    "type": "boolean",
    "label": "keepSpotifyActivityOnIdle",
    "description": "Keep Spotify activity playing when idling",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "spotifyShareCommands",
  "name": "SpotifyShareCommands",
  "description": "Share your current Spotify track, album or artist via slash command (/track, /album, /artist)",
  "tags": [
   "Media",
   "Commands"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "startupTimings",
  "name": "StartupTimings",
  "description": "Adds Startup Timings to the Settings menu",
  "tags": [
   "Developers"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "stickerPaste",
  "name": "StickerPaste",
  "description": "Makes picking a sticker in the sticker picker insert it into the chatbox instead of instantly sending",
  "tags": [
   "Emotes",
   "Chat"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "streamerModeOnStream",
  "name": "StreamerModeOn",
  "description": "Automatically enables streamer mode when you start streaming in Discord",
  "tags": [
   "Privacy",
   "Utility"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "superReactionTweaks",
  "name": "SuperReactionTweaks",
  "description": "Customize the limit of Super Reactions playing at once, and super react by default",
  "tags": [
   "Reactions",
   "Emotes"
  ],
  "settings": [
   {
    "key": "superReactByDefault",
    "type": "boolean",
    "label": "superReactByDefault",
    "description": "Reaction picker will default to Super Reactions",
    "defaultValue": true
   },
   {
    "key": "unlimitedSuperReactionPlaying",
    "type": "boolean",
    "label": "unlimitedSuperReactionPlaying",
    "description": "Remove the limit on Super Reactions playing at once",
    "defaultValue": false
   },
   {
    "key": "superReactionPlayingLimit",
    "type": "number",
    "label": "superReactionPlayingLimit",
    "description": "Max Super Reactions to play at once. 0 to disable playing Super Reactions",
    "defaultValue": 20
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "textReplace",
  "name": "TextReplace",
  "description": "Replace text in your messages. You can find pre-made rules in the #textreplace-rules channel in Vencord's Server",
  "tags": [
   "Chat",
   "Customisation",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "themeAttributes",
  "name": "ThemeAttributes",
  "description": "Adds data attributes to various elements for theming purposes",
  "tags": [
   "Appearance",
   "Customisation"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "translate",
  "name": "Translate",
  "description": "Translate messages with Google Translate, DeepL or Kagi.",
  "tags": [
   "Chat",
   "Utility"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "typingIndicator",
  "name": "TypingIndicator",
  "description": "Adds an indicator if someone is typing on a channel.",
  "tags": [
   "Notifications",
   "Appearance",
   "Servers"
  ],
  "settings": [
   {
    "key": "includeCurrentChannel",
    "type": "boolean",
    "label": "includeCurrentChannel",
    "description": "Whether to show the typing indicator for the currently selected channel",
    "defaultValue": true
   },
   {
    "key": "includeMutedChannels",
    "type": "boolean",
    "label": "includeMutedChannels",
    "description": "Whether to show the typing indicator for muted channels.",
    "defaultValue": false
   },
   {
    "key": "includeIgnoredUsers",
    "type": "boolean",
    "label": "includeIgnoredUsers",
    "description": "Whether to show the typing indicator for ignored users.",
    "defaultValue": false
   },
   {
    "key": "includeBlockedUsers",
    "type": "boolean",
    "label": "includeBlockedUsers",
    "description": "Whether to show the typing indicator for blocked users.",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "typingTweaks",
  "name": "TypingTweaks",
  "description": "Show avatars and role colours in the typing indicator",
  "tags": [
   "Appearance",
   "Customisation"
  ],
  "settings": [
   {
    "key": "showAvatars",
    "type": "boolean",
    "label": "showAvatars",
    "description": "Show avatars in the typing indicator",
    "defaultValue": true
   },
   {
    "key": "showRoleColors",
    "type": "boolean",
    "label": "showRoleColors",
    "description": "Show role colors in the typing indicator",
    "defaultValue": true
   },
   {
    "key": "alternativeFormatting",
    "type": "boolean",
    "label": "alternativeFormatting",
    "description": "Show a more useful message when several users are typing",
    "defaultValue": true
   },
   {
    "key": "amITyping",
    "type": "boolean",
    "label": "amITyping",
    "description": "Shows you if other people can see you typing",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "unindent",
  "name": "Unindent",
  "description": "Trims leading indentation from codeblocks",
  "tags": [
   "Chat",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "unlockedAvatarZoom",
  "name": "UnlockedAvatarZoom",
  "description": "Allows you to zoom in further in the image crop tool when changing your avatar",
  "tags": [
   "Media",
   "Utility"
  ],
  "settings": [
   {
    "key": "zoomMultiplier",
    "type": "number",
    "label": "zoomMultiplier",
    "description": "Zoom multiplier",
    "defaultValue": 4
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "unsuppressEmbeds",
  "name": "UnsuppressEmbeds",
  "description": "Allows you to unsuppress embeds in messages",
  "tags": [
   "Chat",
   "Utility"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "userMessagesPronouns",
  "name": "UserMessagesPronouns",
  "description": "Adds pronouns to chat user messages",
  "tags": [
   "Chat",
   "Appearance"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "userVoiceShow",
  "name": "UserVoiceShow",
  "description": "Shows an indicator when a user is in a Voice Channel",
  "tags": [
   "Voice",
   "Appearance",
   "Friends"
  ],
  "settings": [
   {
    "key": "showInUserProfileModal",
    "type": "boolean",
    "label": "showInUserProfileModal",
    "description": "Show a user's Voice Channel indicator in their profile next to the name",
    "defaultValue": true
   },
   {
    "key": "showInMemberList",
    "type": "boolean",
    "label": "showInMemberList",
    "description": "Show a user's Voice Channel indicator in the member and DMs list",
    "defaultValue": true
   },
   {
    "key": "showInMessages",
    "type": "boolean",
    "label": "showInMessages",
    "description": "Show a user's Voice Channel indicator in messages",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "usrbg",
  "name": "USRBG",
  "description": "Displays user banners from USRBG, allowing anyone to get a banner without Nitro",
  "tags": [
   "Appearance",
   "Customisation"
  ],
  "settings": [
   {
    "key": "nitroFirst",
    "type": "select",
    "label": "nitroFirst",
    "description": "Banner to use if both Nitro and USRBG banners are present",
    "options": [
     {
      "label": "Nitro banner",
      "value": true
     },
     {
      "label": "USRBG banner",
      "value": false
     }
    ],
    "defaultValue": true
   },
   {
    "key": "voiceBackground",
    "type": "boolean",
    "label": "voiceBackground",
    "description": "Use USRBG banners as voice chat backgrounds",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "validReply",
  "name": "ValidReply",
  "description": "Fixes \"Message could not be loaded\" upon hovering over the reply",
  "tags": [
   "Chat",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "validUser",
  "name": "ValidUser",
  "description": "Fix mentions for unknown users showing up as '@unknown-user' (hover over a mention to fix it)",
  "tags": [
   "Chat",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "vcNarrator",
  "name": "VcNarrator",
  "description": "Announces when users join, leave, or move voice channels via narrator",
  "tags": [
   "Voice",
   "Accessibility"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "viewIcons",
  "name": "ViewIcons",
  "description": "Makes avatars and banners in user profiles clickable, adds View Icon/Banner/Avatar Decoration entries in the user, server and group channel context menu.",
  "tags": [
   "Media",
   "Servers",
   "Appearance"
  ],
  "settings": [
   {
    "key": "format",
    "type": "select",
    "label": "format",
    "description": "Choose the image format to use for non-animated images. Animated images will always use .webp",
    "options": [
     {
      "label": "webp",
      "value": "webp"
     },
     {
      "label": "png",
      "value": "png"
     },
     {
      "label": "jpg",
      "value": "jpg"
     }
    ],
    "defaultValue": "webp"
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "viewRaw",
  "name": "ViewRaw",
  "description": "Copy and view the raw content/data of any message, channel or guild",
  "tags": [
   "Chat",
   "Developers"
  ],
  "settings": [
   {
    "key": "clickMethod",
    "type": "select",
    "label": "clickMethod",
    "description": "Change the button to view the raw content/data of any message.",
    "options": [
     {
      "label": "Left Click to view the raw content.",
      "value": "Left"
     },
     {
      "label": "Right click to view the raw content.",
      "value": "Right"
     }
    ],
    "defaultValue": "Left"
   },
   {
    "key": "messageContextMenu",
    "type": "boolean",
    "label": "messageContextMenu",
    "description": "Show in message context menu",
    "defaultValue": false
   },
   {
    "key": "sortKeys",
    "type": "boolean",
    "label": "sortKeys",
    "description": "Alphabetically sort the keys of the raw data.",
    "defaultValue": true
   },
   {
    "key": "stripSensitiveData",
    "type": "boolean",
    "label": "stripSensitiveData",
    "description": "Remove sensitive data from the raw data, such as your email and phone number.",
    "defaultValue": true
   }
  ],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "vcDoubleClick",
  "name": "VoiceChatDoubleClick",
  "description": "Join voice chats via double click instead of single click",
  "tags": [
   "Voice"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "voiceDownload",
  "name": "VoiceDownload",
  "description": "Adds a download to voice messages. (Opens a new browser tab)",
  "tags": [
   "Voice",
   "Media"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "voiceMessages",
  "name": "VoiceMessages",
  "description": "Allows you to send voice messages like on mobile. To do so, right click the upload button and click Send Voice Message",
  "tags": [
   "Voice"
  ],
  "settings": [
   {
    "key": "noiseSuppression",
    "type": "boolean",
    "label": "noiseSuppression",
    "description": "Noise Suppression",
    "defaultValue": true
   },
   {
    "key": "echoCancellation",
    "type": "boolean",
    "label": "echoCancellation",
    "description": "Echo Cancellation",
    "defaultValue": true
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "volumeBooster",
  "name": "VolumeBooster",
  "description": "Allows you to set the user and stream volume above the default maximum",
  "tags": [
   "Voice",
   "Utility"
  ],
  "settings": [
   {
    "key": "multiplier",
    "type": "number",
    "label": "multiplier",
    "description": "Volume Multiplier",
    "defaultValue": 2
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "webContextMenus.web",
  "name": "WebContextMenus",
  "description": "Re-adds context menus missing in the web version of Discord: Links & Images (Copy/Open Link/Image), Text Area (Copy, Cut, Paste, SpellCheck)",
  "tags": [
   "Utility"
  ],
  "settings": [
   {
    "key": "addBack",
    "type": "boolean",
    "label": "addBack",
    "description": "Add back the Discord context menus for images, links and the chat input bar",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "webKeybinds.web",
  "name": "WebKeybinds",
  "description": "Re-adds keybinds missing in the web version of Discord. Only works fully on Vesktop/Equibop/Legcord, not inside your browser",
  "tags": [
   "Shortcuts"
  ],
  "settings": [
   {
    "key": "showNavigationButtons",
    "type": "boolean",
    "label": "showNavigationButtons",
    "description": "Show the back/forward navigation buttons in the title bar.",
    "defaultValue": true
   },
   {
    "key": "overrideCommonKeybinds",
    "type": "boolean",
    "label": "overrideCommonKeybinds",
    "description": "Allows discord to override the most common tab navigation keybinds (ctrl+t, ctrl+shift+t, ctrl+tab, ctrl+shift+tab, ctrl+n). Only works in a few select browsers that allow website keybinds to take priority over native ones.",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "webPWA.browser",
  "name": "WebPWA",
  "description": "Makes Discord installable as an App (PWA). Enables notification badges, global key-binds and Discord's custom title bar.",
  "tags": [
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "arRPC.web",
  "name": "WebRichPresence",
  "description": "Client plugin for arRPC to enable RPC on Discord Web (experimental)",
  "tags": [
   "Activity",
   "Utility"
  ],
  "settings": [],
  "hasPatches": false,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "webScreenShare.browser",
  "name": "WebScreenShare",
  "description": "Adds a screenshare options menu. Allows for changing resolution, framerate, encoding hints, and system audio settings.",
  "tags": [
   "Voice",
   "Utility"
  ],
  "settings": [],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "webScreenShareFixes.web",
  "name": "WebScreenShareFixes",
  "description": "Removes 2500kbps bitrate cap on chromium and vesktop clients, enables stereo stream audio with a higher bitrate, raises the start bitrate of streams, uses hardware H264 encoding, fixes CPU usage growing endlessly while screensharing and prevents local audio playback during thumbnail generation.",
  "tags": [
   "Voice"
  ],
  "settings": [
   {
    "key": "betterCodecs",
    "type": "boolean",
    "label": "betterCodecs",
    "description": "MAY CAUSE ISSUES! Enable the AV1 codec, preferred over H264 when your device can encode it in hardware. Should improve quality but may lead to issues like infinitely loading streams.",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "whoReacted",
  "name": "WhoReacted",
  "description": "Renders the avatars of users who reacted to a message",
  "tags": [
   "Reactions",
   "Chat",
   "Appearance"
  ],
  "settings": [
   {
    "key": "clickableAvatars",
    "type": "boolean",
    "label": "clickableAvatars",
    "description": "While this is enabled, clicking a reacting user's avatar will open their profile instead of adding the reaction",
    "defaultValue": true
   },
   {
    "key": "reactionLimit",
    "type": "number",
    "label": "reactionLimit",
    "description": "Only show for messages with at most this many reactions",
    "defaultValue": 8
   },
   {
    "key": "reactorLimit",
    "type": "number",
    "label": "reactorLimit",
    "description": "Only show for reactions with at most this many users who reacted (0 to always show)",
    "defaultValue": 0
   },
   {
    "key": "disableReadOnlyChannels",
    "type": "boolean",
    "label": "disableReadOnlyChannels",
    "description": "Disable showing for messages sent in channels that you cannot send messages, such as announcement channels",
    "defaultValue": false
   }
  ],
  "hasPatches": true,
  "hasStart": false,
  "hasStop": false,
  "hasFlux": false,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 },
 {
  "id": "xsOverlay",
  "name": "XSOverlay",
  "description": "Forwards discord notifications to XSOverlay, for easy viewing in VR",
  "tags": [
   "Notifications"
  ],
  "settings": [
   {
    "key": "webSocketPort",
    "type": "number",
    "label": "webSocketPort",
    "description": "Websocket port",
    "defaultValue": 42070,
    "min": 1,
    "max": 65535
   },
   {
    "key": "preferUDP",
    "type": "boolean",
    "label": "Prefer UDP",
    "description": "Enable if you use an older build of XSOverlay unable to connect through websockets. This setting is ignored on web.",
    "defaultValue": false
   },
   {
    "key": "botNotifications",
    "type": "boolean",
    "label": "botNotifications",
    "description": "Allow bot notifications",
    "defaultValue": false
   },
   {
    "key": "serverNotifications",
    "type": "boolean",
    "label": "serverNotifications",
    "description": "Allow server notifications",
    "defaultValue": true
   },
   {
    "key": "dmNotifications",
    "type": "boolean",
    "label": "DM Notifications",
    "description": "Allow Direct Message notifications",
    "defaultValue": true
   },
   {
    "key": "groupDmNotifications",
    "type": "boolean",
    "label": "Group DM Notifications",
    "description": "Allow Group DM notifications",
    "defaultValue": true
   },
   {
    "key": "callNotifications",
    "type": "boolean",
    "label": "callNotifications",
    "description": "Allow call notifications",
    "defaultValue": true
   },
   {
    "key": "pingColor",
    "type": "string",
    "label": "pingColor",
    "description": "User mention color",
    "defaultValue": "#7289da"
   },
   {
    "key": "channelPingColor",
    "type": "string",
    "label": "channelPingColor",
    "description": "Channel mention color",
    "defaultValue": "#8a2be2"
   },
   {
    "key": "soundPath",
    "type": "string",
    "label": "soundPath",
    "description": "Notification sound (default/warning/error)",
    "defaultValue": "default"
   },
   {
    "key": "timeout",
    "type": "number",
    "label": "timeout",
    "description": "Notification duration (secs)",
    "defaultValue": 3,
    "min": 0
   },
   {
    "key": "lengthBasedTimeout",
    "type": "boolean",
    "label": "lengthBasedTimeout",
    "description": "Extend duration with message length",
    "defaultValue": true
   },
   {
    "key": "opacity",
    "type": "number",
    "label": "opacity",
    "description": "Notif opacity",
    "defaultValue": 1
   },
   {
    "key": "volume",
    "type": "number",
    "label": "volume",
    "description": "Volume",
    "defaultValue": 0.2
   }
  ],
  "hasPatches": false,
  "hasStart": true,
  "hasStop": false,
  "hasFlux": true,
  "hasOnBeforeMessageSend": false,
  "hasOnBeforeMessageEdit": false
 }
];
