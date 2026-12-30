import React from 'react';
import { Typography } from '@/ui/components/typography';
import {
  AIIcon,
  Arrow2DownIcon,
  ArrowDownIcon,
  ArrowNarrowDownIcon,
  ArrowNarrowLeftIcon,
  ArrowNarrowRightIcon,
  ArrowNarrowUpIcon,
  ArrowUpIcon,
  BitcoinIcon,
  BookmarksBigIcon,
  BookmarksIcon,
  BotCircleIcon,
  BothubAggIcon,
  BusinessColoredIcon,
  CardIcon,
  ChatIcon,
  ChatsIcon,
  CheckCircleIcon,
  CheckSmallIcon,
  CheckedIcon,
  CloseIcon,
  CoderIcon,
  CopyIcon,
  DashboardIcon,
  EditIcon,
  EmailCircleIcon,
  ErrorBigIcon,
  FiltersIcon,
  FreeIcon,
  Habr2Icon,
  HabrIcon,
  HotnessIcon,
  InfoBigIcon,
  InfoIcon,
  LanguageIcon,
  LinksIcon,
  LockCircleIcon,
  LogoutIcon,
  MediumCircleIcon,
  MenuDotIcon,
  MenuIcon,
  MjIcon,
  Plus1Icon,
  Plus2Icon,
  PresetsBigIcon,
  ReferalIcon,
  RestoreIcon,
  SearchCircleIcon,
  SendIcon,
  SettingsIcon,
  StarIcon,
  StopIcon,
  SuccessBigIcon,
  TariffIcon,
  TgCircleIcon,
  TgColoredIcon,
  ThumbDownIcon,
  ThumbUpIcon,
  TrashIcon,
  UpdateIcon,
  UserProfileIcon,
  WarningBigIcon,
  YoucassaIcon,
  LightIcon,
  DarkIcon,
  ActionChatIcon,
  AttachIcon,
  AvatarAddIcon,
  BrushIcon,
  CalendarIcon,
  ClaudeIcon,
  CookieIcon,
  DallEIcon,
  DownloadImgIcon,
  ErrorIcon,
  ExpandIcon,
  EyeIcon,
  FaceIcon,
  GearIcon,
  GearMinIcon,
  GenerationIcon,
  Gpt35Icon,
  Gpt4Icon,
  ImagineIcon,
  Imagine2Icon,
  LoaderIcon,
  LoaderCircularIcon,
  LoaderCircularGradientIcon,
  MinusIcon,
  MjWhiteIcon,
  PromptIcon,
  RabbitIcon,
  Ratio1x1Icon,
  Ratio2x3Icon,
  Ratio3x2Icon,
  Ratio4x5Icon,
  Ratio4x7Icon,
  Ratio5x4Icon,
  Ratio7x4Icon,
  Ratio16x9Icon,
  Ratio9x16Icon,
  Ratio21x9Icon,
  Ratio9x21Icon,
  RefferalMinIcon,
  SearchDataIcon,
  SquareIcon,
  TurtleIcon,
  UpscaleIcon,
  WithdrawIcon,
  SearchPlusIcon,
  LightningIcon,
  BlogCircleIcon,
  StripeIcon,
  PublicIcon,
  PrivateIcon,
  CorporateIcon,
  MistralIcon,
  GeminiIcon,
  SearchSimpleIcon,
  SadRobotIcon,
  ModelIcon,
  PhoneColoredIcon,
  QuestionsIcon,
  PdfBigIcon,
  XlsBigIcon,
  WordBigIcon,
  TxtBigIcon,
  PdfIcon,
  XlsIcon,
  WordIcon,
  TxtIcon,
  BothubLogoGradient,
  TelegramLogoGradient,
  DeclineCircleIcon,
  SimpleGearBgIcon,
  AdvancedFilterIcon,
  BigCorporateIcon,
  BigMjIcon,
  BigStatsIcon,
  BigModelsIcon,
  BigSuccessIcon,
  BigUsersIcon,
  OptionalPresetsIcon,
  WalletWithdrawIcon,
  BigFavoriteIcon,
  BigPresetsIcon,
  BigReferalIcon,
  AttachFileIcon,
  AttachFileBigIcon,
  VoiceIcon,
  PlayButtonIcon,
  PauseButtonIcon,
  TextReadIcon,
  TextHideIcon,
  BestChatBots,
  UploadIcon,
  EnterIcon,
  DiscordCircleIcon,
  BlackForestLabsIcon,
  FluxIcon,
  StableDiffusionIcon,
  StabilityAIIcon,
  ArticleGeneratorIcon,
  SuccessIcon,
  GoogleIcon,
  YandexIcon,
  VKIcon,
  ResendIcon,
  BigArticleIcon,
  MinWindowIcon,
  MaxWindowIcon,
  AddChatIcon,
  AddGroupIcon,
  DeleteChatIcon,
  DragDotIcon,
  TempChatIcon,
  ForkChatIcon,
  SidebarChatIcon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
  TextStrikethroughIcon,
  RefreshIcon,
  CopyVariantsIcon,
  SortAscendingIcon,
  SortDescendingIcon,
  QuoteIcon,
  URLCircleIcon,
  HideUiIcon,
  ShowUiIcon,
  SortUserIcon,
  HappyRobotIcon,
  ManageChatIcon,
  IncludeContextIcon,
  WebSearchIcon,
  AnalyzeUrlsIcon,
  QueueIcon,
  COTR1Icon,
  LoaderCircularGradient2Icon,
  SortAlphabetAscendingIcon,
  SortAlphabetDescendingIcon,
  SortDateAscendingIcon,
  SortDateDescendingIcon,
  PrintIcon,
  Pc1Icon,
  Pc2Icon,
  Pc3Icon,
  FlagRUIcon,
  FlagKZIcon,
  VolumeIcon,
  FavoriteProfileIcon,
  CodeGenerationIcon,
  EssayGenerationIcon,
  ImageGenerationIcon,
  SpeechSynthesysIcon,
  SpellingIcon,
  TrafficAnalisysIcon,
  TextGenerationIcon,
  StarUnfilledIcon,
  TranscriptionIcon,
  TextRewriteIcon,
  ExclamationIcon,
  OrganizationIcon,
  SimpleGearIcon,
  SetchelIcon,
  ArticleIcon,
  AssemblyIcon,
  DataVisualisationIcon,
  DocumentAnalisysIcon,
  ProblemSolvmentIcon,
  SettingAnalisysIcon,
  TranslationIcon,
  StarsIcon,
  ArticlesIcon,
  BlogPostIcon,
  BookIcon,
  BowTieIcon,
  CaseStudyIcon,
  CommentsIcon,
  GuideIcon,
  MarketingIcon,
  PostIcon,
  ReviewIcon,
  ScientificArticleIcon,
  SellingTextIcon,
  TextBookIcon,
  WindIcon,
  SidebarToggleRight,
  SidebarToggleLeft,
  AcademyIcon,
  DeepSeekIcon,
  GridHorizontalIcon,
  GridVerticalIcon,
  GrokIcon,
  QwenIcon,
  ReportIcon,
  StarGradientIcon,
  MusicNoteIcon,
  CustomerSupportIcon,
  AddProfileIcon,
  TokenCounterIcon,
  VideoCameraIcon,
  SortAlphabetTopBottomIcon,
  SortAlphabetBottomTopIcon,
  PauseIcon,
  PlayIcon,
  Restore2Icon,
  VideoGenerationIcon,
  VeoModelIcon,
  RunwayIcon,
  QueueSelectIcon,
  AppleIcon,
  MailColoredIcon,
  ShieldIcon,
  StarsGradientIcon,
  FireIcon,
  BrainIcon,
  ClaudeBlackIcon,
  MjPurpleIcon,
  VKFilledIcon,
  TelegramFilledIcon,
  ExchangeIcon,
  TimeIcon,
  HistoryIcon,
  MoneyPlusIcon,
  MoneyStackIcon,
  SortNumericBottomIcon,
  SortNumericTopIcon,
  BulbIcon,
  PromptQueueIcon,
  ImageIcon,
  TextIcon,
  CodeIcon,
  BlueGrokIcon,
  DoubleImageIcon,
  PdfBlackIcon,
  CsvBlackIcon,
  XlsBlackIcon,
  WordBlackIcon,
  BrainBlackIcon,
  TxtBlackIcon,
  FolderIcon,
  ChatDocIcon,
  WorkspaceIcon,
  MoneySpendIcon,
  MoneyMinusIcon,
  MaxLogoGradient,
  MusicFileIcon,
  EmptyWordIcon,
  SadFileIcon,
  HappyFileIcon,
  VolumeOffIcon,
  GitHubIcon,
  EraseIcon,
  ArrowNarrowStarsRightIcon,
  LiteratureListIcon,
  BellDotIcon,
  BellIcon,
  KwaivgiIcon,
  DollarIcon,
  ChatLineIcon,
  CrownLineIcon,
  CodeLineIcon,
  BuildingLineIcon,
  MonitorLineIcon,
  HelpLineIcon,
  GearLineIcon,
  UserLineIcon,
  TabChatsIcon,
  TabProfileIcon,
  TabPlansIcon,
  TabSettingsIcon,
  MenuLineIcon,
  BackLineIcon,
  ChatDashedLineIcon,
  ChatPlusLineIcon,
  ArrowRightLineIcon,
  PaletteLineIcon,
  GiftLineIcon,
  ShieldLineIcon,
  LinkLineIcon,
  UsersLineIcon,
  CardLineIcon,
  SignOutLineIcon,
  PlusLineIcon,
  ChevronDownLineIcon,
  TempChatLineIcon,
  PanelHideLineIcon,
  PanelShowLineIcon,
  SearchLineIcon,
  CloseLineIcon,
  LayersLineIcon,
  GridLineIcon,
  ListLineIcon,
  FolderLineIcon,
  FolderPlusLineIcon,
  DotsLineIcon,
  CheckLineIcon,
  SelectLineIcon,
  PencilLineIcon,
  ExportLineIcon,
  TrashLineIcon,
  FlagLineIcon,
  LogoutLineIcon,
  MicLineIcon,
  ArrowUpLineIcon,
  StopSquareIcon,
  PaperclipLineIcon,
  WrenchLineIcon,
  SlidersLineIcon,
  GlobeLineIcon,
  ScalesLineIcon,
  ImageLineIcon,
  DocLineIcon,
  BookLineIcon,
  GitLineIcon,
  VideoLineIcon,
  MusicLineIcon,
  SpeakerLineIcon,
  TargetLineIcon,
  SparkleLineIcon,
  ChevronRightLineIcon,
  ClockLineIcon,
  GemLineIcon,
  CopiesLineIcon,
  ScreenLineIcon,
  SpeakerOffLineIcon,
  CameraLineIcon,
  WandLineIcon,
  RestoreLineIcon,
  TextLinesLineIcon,
  PictureLineIcon,
  NoteLineIcon,
  WaveLineIcon,
  MinusLineIcon,
  BellLineIcon,
  ExpandLineIcon,
  CollapseLineIcon,
  ShareLineIcon,
  CopyLineIcon,
  RefreshLineIcon,
  ThumbUpLineIcon,
  ThumbDownLineIcon,
  ForkLineIcon,
  DownloadLineIcon,
  VolumeLineIcon,
  VolumeLowLineIcon,
  VolumeMuteLineIcon,
  FullscreenLineIcon,
  FullscreenExitLineIcon,
  ReplayLineIcon,
  Rewind10LineIcon,
  Forward10LineIcon,
} from '@/ui/icons';
import { IconItem } from './item';
import { IconProvider, IconProviderProps } from '@/ui/components/icon';
import styles from './styles.module.scss';

export type IconsProps = IconProviderProps;

export const Icons: React.FC<IconsProps> = ({ ...props }) => (
  <IconProvider
    {...props}
    size={24}
  >
    <div className={styles.root}>
      <Typography className={styles.title}>Icons</Typography>
      <div className={styles.list}>
        <IconItem name="ArrowDownIcon">{ArrowDownIcon}</IconItem>
        <IconItem name="ArrowUpIcon">{ArrowUpIcon}</IconItem>
        <IconItem name="CheckSmallIcon">{CheckSmallIcon}</IconItem>
        <IconItem name="LanguageIcon">{LanguageIcon}</IconItem>
        <IconItem name="YoucassaIcon">{YoucassaIcon}</IconItem>
        <IconItem name="BitcoinIcon">{BitcoinIcon}</IconItem>
        <IconItem name="DashboardIcon">{DashboardIcon}</IconItem>
        <IconItem name="UserProfileIcon">{UserProfileIcon}</IconItem>
        <IconItem name="LogoutIcon">{LogoutIcon}</IconItem>
        <IconItem name="SendIcon">{SendIcon}</IconItem>
        <IconItem name="Plus1Icon">{Plus1Icon}</IconItem>
        <IconItem name="Plus2Icon">{Plus2Icon}</IconItem>
        <IconItem name="MenuIcon">{MenuIcon}</IconItem>
        <IconItem name="MenuDotIcon">{MenuDotIcon}</IconItem>
        <IconItem name="ArrowNarrowLeftIcon">{ArrowNarrowLeftIcon}</IconItem>
        <IconItem name="ArrowNarrowRightIcon">{ArrowNarrowRightIcon}</IconItem>
        <IconItem name="CloseIcon">{CloseIcon}</IconItem>
        <IconItem name="SettingsIcon">{SettingsIcon}</IconItem>
        <IconItem name="CheckCircleIcon">{CheckCircleIcon}</IconItem>
        <IconItem name="TgCircleIcon">{TgCircleIcon}</IconItem>
        <IconItem name="EmailCircleIcon">{EmailCircleIcon}</IconItem>
        <IconItem name="LockCircleIcon">{LockCircleIcon}</IconItem>
        <IconItem name="MediumCircleIcon">{MediumCircleIcon}</IconItem>
        <IconItem name="BotCircleIcon">{BotCircleIcon}</IconItem>
        <IconItem name="HabrIcon">{HabrIcon}</IconItem>
        <IconItem name="DiscordCircleIcon">{DiscordCircleIcon}</IconItem>
        <IconItem name="Habr2Icon">{Habr2Icon}</IconItem>
        <IconItem name="BothubAggIcon">{BothubAggIcon}</IconItem>
        <IconItem name="TgColoredIcon">{TgColoredIcon}</IconItem>
        <IconItem name="BusinessColoredIcon">{BusinessColoredIcon}</IconItem>
        <IconItem name="Arrow2DownIcon">{Arrow2DownIcon}</IconItem>
        <IconItem name="LinksIcon">{LinksIcon}</IconItem>
        <IconItem name="CheckedIcon">{CheckedIcon}</IconItem>
        <IconItem name="HotnessIcon">{HotnessIcon}</IconItem>
        <IconItem name="FreeIcon">{FreeIcon}</IconItem>
        <IconItem name="SidebarToggleLeft">{SidebarToggleLeft}</IconItem>
        <IconItem name="SidebarToggleRight">{SidebarToggleRight}</IconItem>
        <IconItem name="EditIcon">{EditIcon}</IconItem>
        <IconItem name="ManageChatIcon">{ManageChatIcon}</IconItem>
        <IconItem name="CopyIcon">{CopyIcon}</IconItem>
        <IconItem name="TrashIcon">{TrashIcon}</IconItem>
        <IconItem name="ChatsIcon">{ChatsIcon}</IconItem>
        <IconItem name="BookmarksBigIcon">{BookmarksBigIcon}</IconItem>
        <IconItem name="PresetsBigIcon">{PresetsBigIcon}</IconItem>
        <IconItem name="ReferalIcon">{ReferalIcon}</IconItem>
        <IconItem name="TariffIcon">{TariffIcon}</IconItem>
        <IconItem name="CoderIcon">{CoderIcon}</IconItem>
        <IconItem name="BookmarksIcon">{BookmarksIcon}</IconItem>
        <IconItem name="AIIcon">{AIIcon}</IconItem>
        <IconItem name="UpdateIcon">{UpdateIcon}</IconItem>
        <IconItem name="RestoreIcon">{RestoreIcon}</IconItem>
        <IconItem name="Restore2Icon">{Restore2Icon}</IconItem>
        <IconItem name="ChatIcon">{ChatIcon}</IconItem>
        <IconItem name="StopIcon">{StopIcon}</IconItem>
        <IconItem name="ThumbUpIcon">{ThumbUpIcon}</IconItem>
        <IconItem name="ThumbDownIcon">{ThumbDownIcon}</IconItem>
        <IconItem name="StarIcon">{StarIcon}</IconItem>
        <IconItem name="InfoBigIcon">{InfoBigIcon}</IconItem>
        <IconItem name="WarningBigIcon">{WarningBigIcon}</IconItem>
        <IconItem name="ErrorBigIcon">{ErrorBigIcon}</IconItem>
        <IconItem name="SuccessBigIcon">{SuccessBigIcon}</IconItem>
        <IconItem name="DragDotIcon">{DragDotIcon}</IconItem>
        <IconItem name="MjIcon">{MjIcon}</IconItem>
        <IconItem name="CardIcon">{CardIcon}</IconItem>
        <IconItem name="ArrowNarrowUpIcon">{ArrowNarrowUpIcon}</IconItem>
        <IconItem name="ArrowNarrowDownIcon">{ArrowNarrowDownIcon}</IconItem>
        <IconItem name="FiltersIcon">{FiltersIcon}</IconItem>
        <IconItem name="InfoIcon">{InfoIcon}</IconItem>
        <IconItem name="SearchCircleIcon">{SearchCircleIcon}</IconItem>
        <IconItem name="LightIcon">{LightIcon}</IconItem>
        <IconItem name="DarkIcon">{DarkIcon}</IconItem>
        <IconItem name="ActionChatIcon">{ActionChatIcon}</IconItem>
        <IconItem name="AttachIcon">{AttachIcon}</IconItem>
        <IconItem name="AvatarAddIcon">{AvatarAddIcon}</IconItem>
        <IconItem name="BrushIcon">{BrushIcon}</IconItem>
        <IconItem name="CalendarIcon">{CalendarIcon}</IconItem>
        <IconItem name="ClaudeIcon">{ClaudeIcon}</IconItem>
        <IconItem name="CookieIcon">{CookieIcon}</IconItem>
        <IconItem name="DallEIcon">{DallEIcon}</IconItem>
        <IconItem name="DownloadImgIcon">{DownloadImgIcon}</IconItem>
        <IconItem name="ErrorIcon">{ErrorIcon}</IconItem>
        <IconItem name="ExpandIcon">{ExpandIcon}</IconItem>
        <IconItem name="MinWindowIcon">{MinWindowIcon}</IconItem>
        <IconItem name="MaxWindowIcon">{MaxWindowIcon}</IconItem>
        <IconItem name="EyeIcon">{EyeIcon}</IconItem>
        <IconItem name="FaceIcon">{FaceIcon}</IconItem>
        <IconItem name="GearIcon">{GearIcon}</IconItem>
        <IconItem name="GearMinIcon">{GearMinIcon}</IconItem>
        <IconItem name="GenerationIcon">{GenerationIcon}</IconItem>
        <IconItem name="Gpt35Icon">{Gpt35Icon}</IconItem>
        <IconItem name="Gpt4Icon">{Gpt4Icon}</IconItem>
        <IconItem name="AssemblyIcon">{AssemblyIcon}</IconItem>
        <IconItem name="ImagineIcon">{ImagineIcon}</IconItem>
        <IconItem name="Imagine2Icon">{Imagine2Icon}</IconItem>
        <IconItem name="LoaderIcon">{LoaderIcon}</IconItem>
        <IconItem name="LoaderCircularIcon">{LoaderCircularIcon}</IconItem>
        <IconItem name="LoaderCircularGradientIcon">
          {LoaderCircularGradientIcon}
        </IconItem>
        <IconItem name="LoaderCircularGradient2Icon">
          {LoaderCircularGradient2Icon}
        </IconItem>
        <IconItem name="MinusIcon">{MinusIcon}</IconItem>
        <IconItem name="MjWhiteIcon">{MjWhiteIcon}</IconItem>
        <IconItem name="PromptIcon">{PromptIcon}</IconItem>
        <IconItem name="RabbitIcon">{RabbitIcon}</IconItem>
        <IconItem name="Ratio1x1Icon">{Ratio1x1Icon}</IconItem>
        <IconItem name="Ratio2x3Icon">{Ratio2x3Icon}</IconItem>
        <IconItem name="Ratio3x2Icon">{Ratio3x2Icon}</IconItem>
        <IconItem name="Ratio4x5Icon">{Ratio4x5Icon}</IconItem>
        <IconItem name="Ratio4x7Icon">{Ratio4x7Icon}</IconItem>
        <IconItem name="Ratio5x4Icon">{Ratio5x4Icon}</IconItem>
        <IconItem name="Ratio7x4Icon">{Ratio7x4Icon}</IconItem>
        <IconItem name="Ratio16x9Icon">{Ratio16x9Icon}</IconItem>
        <IconItem name="Ratio9x16Icon">{Ratio9x16Icon}</IconItem>
        <IconItem name="Ratio21x9Icon">{Ratio21x9Icon}</IconItem>
        <IconItem name="Ratio9x21Icon">{Ratio9x21Icon}</IconItem>
        <IconItem name="RefferalMinIcon">{RefferalMinIcon}</IconItem>
        <IconItem name="SearchDataIcon">{SearchDataIcon}</IconItem>
        <IconItem name="SquareIcon">{SquareIcon}</IconItem>
        <IconItem name="TurtleIcon">{TurtleIcon}</IconItem>
        <IconItem name="UpscaleIcon">{UpscaleIcon}</IconItem>
        <IconItem name="WithdrawIcon">{WithdrawIcon}</IconItem>
        <IconItem name="SearchPlusIcon">{SearchPlusIcon}</IconItem>
        <IconItem name="LightningIcon">{LightningIcon}</IconItem>
        <IconItem name="BlogCircleIcon">{BlogCircleIcon}</IconItem>
        <IconItem name="PublicIcon">{PublicIcon}</IconItem>
        <IconItem name="PrivateIcon">{PrivateIcon}</IconItem>
        <IconItem name="CorporateIcon">{CorporateIcon}</IconItem>
        <IconItem name="MistralIcon">{MistralIcon}</IconItem>
        <IconItem name="GeminiIcon">{GeminiIcon}</IconItem>
        <IconItem name="StripeIcon">{StripeIcon}</IconItem>
        <IconItem name="SearchSimpleIcon">{SearchSimpleIcon}</IconItem>
        <IconItem name="HappyRobotIcon">{HappyRobotIcon}</IconItem>
        <IconItem name="SadRobotIcon">{SadRobotIcon}</IconItem>
        <IconItem name="HappyRobotIcon">{HappyRobotIcon}</IconItem>
        <IconItem name="ModelIcon">{ModelIcon}</IconItem>
        <IconItem name="PhoneColoredIcon">{PhoneColoredIcon}</IconItem>
        <IconItem name="QuestionsIcon">{QuestionsIcon}</IconItem>
        <IconItem name="PdfBigIcon">{PdfBigIcon}</IconItem>
        <IconItem name="XlsBigIcon">{XlsBigIcon}</IconItem>
        <IconItem name="WordBigIcon">{WordBigIcon}</IconItem>
        <IconItem name="TxtBigIcon">{TxtBigIcon}</IconItem>
        <IconItem name="PdfIcon">{PdfIcon}</IconItem>
        <IconItem name="XlsIcon">{XlsIcon}</IconItem>
        <IconItem name="WordIcon">{WordIcon}</IconItem>
        <IconItem name="TxtIcon">{TxtIcon}</IconItem>
        <IconItem
          name="BothubLogoGradient"
          size={32}
        >
          {BothubLogoGradient}
        </IconItem>
        <IconItem
          name="TelegramLogoGradient"
          size={32}
        >
          {TelegramLogoGradient}
        </IconItem>
        <IconItem
          name="DeclineCircleIcon"
          size={32}
        >
          {DeclineCircleIcon}
        </IconItem>
        <IconItem name="SimpleGearBgIcon">{SimpleGearBgIcon}</IconItem>
        <IconItem name="AdvancedFilterIcon">{AdvancedFilterIcon}</IconItem>
        <IconItem name="BigCorporateIcon">{BigCorporateIcon}</IconItem>
        <IconItem name="BigMjIcon">{BigMjIcon}</IconItem>
        <IconItem name="BigStatsIcon">{BigStatsIcon}</IconItem>
        <IconItem name="BigModelsIcon">{BigModelsIcon}</IconItem>
        <IconItem name="BigSuccessIcon">{BigSuccessIcon}</IconItem>
        <IconItem name="BigUsersIcon">{BigUsersIcon}</IconItem>
        <IconItem name="OptionalPresetsIcon">{OptionalPresetsIcon}</IconItem>
        <IconItem name="WalletWithdrawIcon">{WalletWithdrawIcon}</IconItem>
        <IconItem name="BigPresetsIcon">{BigPresetsIcon}</IconItem>
        <IconItem name="BigFavoriteIcon">{BigFavoriteIcon}</IconItem>
        <IconItem name="BigReferalIcon">{BigReferalIcon}</IconItem>
        <IconItem name="BigArticleIcon">{BigArticleIcon}</IconItem>
        <IconItem name="AttachFileIcon">{AttachFileIcon}</IconItem>
        <IconItem name="AttachFileBigIcon">{AttachFileBigIcon}</IconItem>
        <IconItem name="VoiceIcon">{VoiceIcon}</IconItem>
        <IconItem name="PlayButtonIcon">{PlayButtonIcon}</IconItem>
        <IconItem name="PauseButtonIcon">{PauseButtonIcon}</IconItem>
        <IconItem name="TextReadIcon">{TextReadIcon}</IconItem>
        <IconItem name="TextHideIcon">{TextHideIcon}</IconItem>
        <IconItem name="BestChatBots">{BestChatBots}</IconItem>
        <IconItem name="UploadIcon">{UploadIcon}</IconItem>
        <IconItem name="EnterIcon">{EnterIcon}</IconItem>
        <IconItem name="BlackForestLabsIcon">{BlackForestLabsIcon}</IconItem>
        <IconItem name="FluxIcon">{FluxIcon}</IconItem>
        <IconItem name="StableDiffusionIcon">{StableDiffusionIcon}</IconItem>
        <IconItem name="StabilityAIIcon">{StabilityAIIcon}</IconItem>
        <IconItem name="ArticleGeneratorIcon">{ArticleGeneratorIcon}</IconItem>
        <IconItem name="SuccessIcon">{SuccessIcon}</IconItem>
        <IconItem name="GoogleIcon">{GoogleIcon}</IconItem>
        <IconItem name="YandexIcon">{YandexIcon}</IconItem>
        <IconItem name="VKIcon">{VKIcon}</IconItem>
        <IconItem name="AppleIcon">{AppleIcon}</IconItem>
        <IconItem name="ResendIcon">{ResendIcon}</IconItem>
        <IconItem name="AddChatIcon">{AddChatIcon}</IconItem>
        <IconItem name="AddGroupIcon">{AddGroupIcon}</IconItem>
        <IconItem name="DeleteChatIcon">{DeleteChatIcon}</IconItem>
        <IconItem name="TempChatIcon">{TempChatIcon}</IconItem>
        <IconItem name="ForkChatIcon">{ForkChatIcon}</IconItem>
        <IconItem name="SidebarChatIcon">{SidebarChatIcon}</IconItem>
        <IconItem name="OrganizationIcon">{OrganizationIcon}</IconItem>
        <IconItem name="SimpleGearIcon">{SimpleGearIcon}</IconItem>
        <IconItem name="TextBoldIcon">{TextBoldIcon}</IconItem>
        <IconItem name="TextItalicIcon">{TextItalicIcon}</IconItem>
        <IconItem name="TextUnderlineIcon">{TextUnderlineIcon}</IconItem>
        <IconItem name="TextStrikethroughIcon">
          {TextStrikethroughIcon}
        </IconItem>
        <IconItem name="RefreshIcon">{RefreshIcon}</IconItem>
        <IconItem name="CopyVariantsIcon">{CopyVariantsIcon}</IconItem>
        <IconItem name="SortUserIcon">{SortUserIcon}</IconItem>
        <IconItem name="SortAscendingIcon">{SortAscendingIcon}</IconItem>
        <IconItem name="SortDescendingIcon">{SortDescendingIcon}</IconItem>
        <IconItem name="SortAlphabetAscendingIcon">
          {SortAlphabetAscendingIcon}
        </IconItem>
        <IconItem name="SortAlphabetDescendingIcon">
          {SortAlphabetDescendingIcon}
        </IconItem>
        <IconItem name="SortDateAscendingIcon">
          {SortDateAscendingIcon}
        </IconItem>
        <IconItem name="SortDateDescendingIcon">
          {SortDateDescendingIcon}
        </IconItem>
        <IconItem name="QuoteIcon">{QuoteIcon}</IconItem>
        <IconItem name="URLCircleIcon">{URLCircleIcon}</IconItem>
        <IconItem name="ShowUiIcon">{ShowUiIcon}</IconItem>
        <IconItem name="HideUiIcon">{HideUiIcon}</IconItem>
        <IconItem name="IncludeContextIcon">{IncludeContextIcon}</IconItem>
        <IconItem name="WebSearchIcon">{WebSearchIcon}</IconItem>
        <IconItem name="AnalyzeUrlsIcon">{AnalyzeUrlsIcon}</IconItem>
        <IconItem name="QueueIcon">{QueueIcon}</IconItem>
        <IconItem name="COTR1Icon">{COTR1Icon}</IconItem>
        <IconItem name="FlagRUIcon">{FlagRUIcon}</IconItem>
        <IconItem name="FlagKZIcon">{FlagKZIcon}</IconItem>
        <IconItem name="PrintIcon">{PrintIcon}</IconItem>
        <IconItem name="Pc1Icon">{Pc1Icon}</IconItem>
        <IconItem name="Pc2Icon">{Pc2Icon}</IconItem>
        <IconItem name="Pc3Icon">{Pc3Icon}</IconItem>
        <IconItem name="CodeGenerationIcon">{CodeGenerationIcon}</IconItem>
        <IconItem name="EssayGenerationIcon">{EssayGenerationIcon}</IconItem>
        <IconItem name="ImageGenerationIcon">{ImageGenerationIcon}</IconItem>
        <IconItem name="SpeechSynthesysIcon">{SpeechSynthesysIcon}</IconItem>
        <IconItem name="SpellingIcon">{SpellingIcon}</IconItem>
        <IconItem name="TextGenerationIcon">{TextGenerationIcon}</IconItem>
        <IconItem name="TrafficAnalisysIcon">{TrafficAnalisysIcon}</IconItem>
        <IconItem name="VolumeIcon">{VolumeIcon}</IconItem>
        <IconItem name="VolumeOffIcon">{VolumeOffIcon}</IconItem>
        <IconItem name="ImageGenerationIcon">{ImageGenerationIcon}</IconItem>
        <IconItem name="SpeechSynthesysIcon">{SpeechSynthesysIcon}</IconItem>
        <IconItem name="StarUnfilledIcon">{StarUnfilledIcon}</IconItem>
        <IconItem name="TranscriptionIcon">{TranscriptionIcon}</IconItem>
        <IconItem name="TextRewriteIcon">{TextRewriteIcon}</IconItem>
        <IconItem name="FavoriteProfileIcon">{FavoriteProfileIcon}</IconItem>
        <IconItem name="ExclamationIcon">{ExclamationIcon}</IconItem>
        <IconItem name="SetchelIcon">{SetchelIcon}</IconItem>
        <IconItem name="ArticleIcon">{ArticleIcon}</IconItem>
        <IconItem name="DataVisualisationIcon">
          {DataVisualisationIcon}
        </IconItem>
        <IconItem name="DocumentAnalisysIcon">{DocumentAnalisysIcon}</IconItem>
        <IconItem name="ProblemSolvmentIcon">{ProblemSolvmentIcon}</IconItem>
        <IconItem name="TranslationIcon">{TranslationIcon}</IconItem>
        <IconItem name="StarsIcon">{StarsIcon}</IconItem>
        <IconItem name="SettingAnalisysIcon">{SettingAnalisysIcon}</IconItem>
        <IconItem name="AcademyIcon">{AcademyIcon}</IconItem>
        <IconItem name="ArticlesIcon">{ArticlesIcon}</IconItem>
        <IconItem name="BlogPostIcon">{BlogPostIcon}</IconItem>
        <IconItem name="BookIcon">{BookIcon}</IconItem>
        <IconItem name="BowTieIcon">{BowTieIcon}</IconItem>
        <IconItem name="CaseStudyIcon">{CaseStudyIcon}</IconItem>
        <IconItem name="CommentsIcon">{CommentsIcon}</IconItem>
        <IconItem name="GuideIcon">{GuideIcon}</IconItem>
        <IconItem name="MarketingIcon">{MarketingIcon}</IconItem>
        <IconItem name="PostIcon">{PostIcon}</IconItem>
        <IconItem name="ReportIcon">{ReportIcon}</IconItem>
        <IconItem name="ReviewIcon">{ReviewIcon}</IconItem>
        <IconItem name="ScientificArticleIcon">
          {ScientificArticleIcon}
        </IconItem>
        <IconItem name="SellingTextIcon">{SellingTextIcon}</IconItem>
        <IconItem name="TextBookIcon">{TextBookIcon}</IconItem>
        <IconItem name="WindIcon">{WindIcon}</IconItem>
        <IconItem name="GrokIcon">{GrokIcon}</IconItem>
        <IconItem name="DeepSeekIcon">{DeepSeekIcon}</IconItem>
        <IconItem name="AcademyIcon">{AcademyIcon}</IconItem>
        <IconItem name="GridVerticalIcon">{GridVerticalIcon}</IconItem>
        <IconItem name="GridHorizontalIcon">{GridHorizontalIcon}</IconItem>
        <IconItem name="StarGradientIcon">{StarGradientIcon}</IconItem>
        <IconItem name="ReportIcon">{ReportIcon}</IconItem>
        <IconItem name="QwenIcon">{QwenIcon}</IconItem>
        <IconItem name="VideoCameraIcon">{VideoCameraIcon}</IconItem>
        <IconItem name="CustomerSupportIcon">{CustomerSupportIcon}</IconItem>
        <IconItem name="TokenCounterIcon">{TokenCounterIcon}</IconItem>
        <IconItem name="AddProfileIcon">{AddProfileIcon}</IconItem>
        <IconItem name="MusicNoteIcon">{MusicNoteIcon}</IconItem>
        <IconItem name="QueueIcon">{QueueIcon}</IconItem>
        <IconItem name="SortAlphabetTopBottomIcon">
          {SortAlphabetTopBottomIcon}
        </IconItem>
        <IconItem name="SortAlphabetBottomTopIcon">
          {SortAlphabetBottomTopIcon}
        </IconItem>
        <IconItem name="PauseIcon">{PauseIcon}</IconItem>
        <IconItem name="PlayIcon">{PlayIcon}</IconItem>
        <IconItem name="VeoModelIcon">{VeoModelIcon}</IconItem>
        <IconItem name="VideoGenerationIcon">{VideoGenerationIcon}</IconItem>
        <IconItem name="RunwayIcon">{RunwayIcon}</IconItem>
        <IconItem name="QueueSelectIcon">{QueueSelectIcon}</IconItem>
        <IconItem name="MailColoredIcon">{MailColoredIcon}</IconItem>
        <IconItem name="ShieldIcon">{ShieldIcon}</IconItem>
        <IconItem name="StarsGradientIcon">{StarsGradientIcon}</IconItem>
        <IconItem name="FireIcon">{FireIcon}</IconItem>
        <IconItem name="BrainIcon">{BrainIcon}</IconItem>
        <IconItem name="ClaudeBlackIcon">{ClaudeBlackIcon}</IconItem>
        <IconItem name="MjPurpleIcon">{MjPurpleIcon}</IconItem>
        <IconItem name="VKFilledIcon">{VKFilledIcon}</IconItem>
        <IconItem name="TelegramFilledIcon">{TelegramFilledIcon}</IconItem>
        <IconItem name="ExchangeIcon">{ExchangeIcon}</IconItem>
        <IconItem name="TimeIcon">{TimeIcon}</IconItem>
        <IconItem name="HistoryIcon">{HistoryIcon}</IconItem>
        <IconItem name="MoneyPlusIcon">{MoneyPlusIcon}</IconItem>
        <IconItem name="MoneyStackIcon">{MoneyStackIcon}</IconItem>
        <IconItem name="SortNumericBottomIcon">
          {SortNumericBottomIcon}
        </IconItem>
        <IconItem name="SortNumericTopIcon">{SortNumericTopIcon}</IconItem>
        <IconItem name="BulbIcon">{BulbIcon}</IconItem>
        <IconItem name="PromptQueueIcon">{PromptQueueIcon}</IconItem>
        <IconItem name="ImageIcon">{ImageIcon}</IconItem>
        <IconItem name="TextIcon">{TextIcon}</IconItem>
        <IconItem name="CodeIcon">{CodeIcon}</IconItem>
        <IconItem name="BlueGrokIcon">{BlueGrokIcon}</IconItem>
        <IconItem name="DoubleImageIcon">{DoubleImageIcon}</IconItem>
        <IconItem name="PdfBlackIcon">{PdfBlackIcon}</IconItem>
        <IconItem name="CsvBlackIcon">{CsvBlackIcon}</IconItem>
        <IconItem name="XlsBlackIcon">{XlsBlackIcon}</IconItem>
        <IconItem name="WordBlackIcon">{WordBlackIcon}</IconItem>
        <IconItem name="BrainBlackIcon">{BrainBlackIcon}</IconItem>
        <IconItem name="MusicFileIcon">{MusicFileIcon}</IconItem>
        <IconItem name="EmptyWordIcon">{EmptyWordIcon}</IconItem>
        <IconItem name="SadFileIcon">{SadFileIcon}</IconItem>
        <IconItem name="HappyFileIcon">{HappyFileIcon}</IconItem>
        <IconItem name="TxtBlackIcon">{TxtBlackIcon}</IconItem>
        <IconItem name="FolderIcon">{FolderIcon}</IconItem>
        <IconItem name="ChatDocIcon">{ChatDocIcon}</IconItem>
        <IconItem name="WorkspaceIcon">{WorkspaceIcon}</IconItem>
        <IconItem name="MoneySpendIcon">{MoneySpendIcon}</IconItem>
        <IconItem name="MoneyMinusIcon">{MoneyMinusIcon}</IconItem>
        <IconItem name="MaxLogoGradient">{MaxLogoGradient}</IconItem>
        <IconItem name="GitHubIcon">{GitHubIcon}</IconItem>
        <IconItem name="EraseIcon">{EraseIcon}</IconItem>
        <IconItem name="ArrowNarrowStarsRightIcon">
          {ArrowNarrowStarsRightIcon}
        </IconItem>
        <IconItem name="LiteratureListIcon">{LiteratureListIcon}</IconItem>
        <IconItem name="BellDotIcon">{BellDotIcon}</IconItem>
        <IconItem name="BellIcon">{BellIcon}</IconItem>
        <IconItem name="KwaivgiIcon">{KwaivgiIcon}</IconItem>
        <IconItem name="DollarIcon">{DollarIcon}</IconItem>
      </div>
      <Typography className={styles.title}>Line icons</Typography>
      <div className={styles.list}>
        <IconItem name="ChatLineIcon">{ChatLineIcon}</IconItem>
        <IconItem name="CrownLineIcon">{CrownLineIcon}</IconItem>
        <IconItem name="CodeLineIcon">{CodeLineIcon}</IconItem>
        <IconItem name="BuildingLineIcon">{BuildingLineIcon}</IconItem>
        <IconItem name="MonitorLineIcon">{MonitorLineIcon}</IconItem>
        <IconItem name="HelpLineIcon">{HelpLineIcon}</IconItem>
        <IconItem name="GearLineIcon">{GearLineIcon}</IconItem>
        <IconItem name="UserLineIcon">{UserLineIcon}</IconItem>
        <IconItem name="TabChatsIcon">{TabChatsIcon}</IconItem>
        <IconItem name="TabProfileIcon">{TabProfileIcon}</IconItem>
        <IconItem name="TabPlansIcon">{TabPlansIcon}</IconItem>
        <IconItem name="TabSettingsIcon">{TabSettingsIcon}</IconItem>
        <IconItem name="MenuLineIcon">{MenuLineIcon}</IconItem>
        <IconItem name="BackLineIcon">{BackLineIcon}</IconItem>
        <IconItem name="ChatDashedLineIcon">{ChatDashedLineIcon}</IconItem>
        <IconItem name="ChatPlusLineIcon">{ChatPlusLineIcon}</IconItem>
        <IconItem name="ArrowRightLineIcon">{ArrowRightLineIcon}</IconItem>
        <IconItem name="PaletteLineIcon">{PaletteLineIcon}</IconItem>
        <IconItem name="GiftLineIcon">{GiftLineIcon}</IconItem>
        <IconItem name="ShieldLineIcon">{ShieldLineIcon}</IconItem>
        <IconItem name="LinkLineIcon">{LinkLineIcon}</IconItem>
        <IconItem name="UsersLineIcon">{UsersLineIcon}</IconItem>
        <IconItem name="CardLineIcon">{CardLineIcon}</IconItem>
        <IconItem name="SignOutLineIcon">{SignOutLineIcon}</IconItem>
        <IconItem name="PlusLineIcon">{PlusLineIcon}</IconItem>
        <IconItem name="ChevronDownLineIcon">{ChevronDownLineIcon}</IconItem>
        <IconItem name="TempChatLineIcon">{TempChatLineIcon}</IconItem>
        <IconItem name="PanelHideLineIcon">{PanelHideLineIcon}</IconItem>
        <IconItem name="PanelShowLineIcon">{PanelShowLineIcon}</IconItem>
        <IconItem name="SearchLineIcon">{SearchLineIcon}</IconItem>
        <IconItem name="CloseLineIcon">{CloseLineIcon}</IconItem>
        <IconItem name="LayersLineIcon">{LayersLineIcon}</IconItem>
        <IconItem name="GridLineIcon">{GridLineIcon}</IconItem>
        <IconItem name="ListLineIcon">{ListLineIcon}</IconItem>
        <IconItem name="FolderLineIcon">{FolderLineIcon}</IconItem>
        <IconItem name="FolderPlusLineIcon">{FolderPlusLineIcon}</IconItem>
        <IconItem name="DotsLineIcon">{DotsLineIcon}</IconItem>
        <IconItem name="CheckLineIcon">{CheckLineIcon}</IconItem>
        <IconItem name="SelectLineIcon">{SelectLineIcon}</IconItem>
        <IconItem name="PencilLineIcon">{PencilLineIcon}</IconItem>
        <IconItem name="ExportLineIcon">{ExportLineIcon}</IconItem>
        <IconItem name="TrashLineIcon">{TrashLineIcon}</IconItem>
        <IconItem name="FlagLineIcon">{FlagLineIcon}</IconItem>
        <IconItem name="LogoutLineIcon">{LogoutLineIcon}</IconItem>
        <IconItem name="MicLineIcon">{MicLineIcon}</IconItem>
        <IconItem name="ArrowUpLineIcon">{ArrowUpLineIcon}</IconItem>
        <IconItem name="StopSquareIcon">{StopSquareIcon}</IconItem>
        <IconItem name="PaperclipLineIcon">{PaperclipLineIcon}</IconItem>
        <IconItem name="WrenchLineIcon">{WrenchLineIcon}</IconItem>
        <IconItem name="SlidersLineIcon">{SlidersLineIcon}</IconItem>
        <IconItem name="GlobeLineIcon">{GlobeLineIcon}</IconItem>
        <IconItem name="ScalesLineIcon">{ScalesLineIcon}</IconItem>
        <IconItem name="ImageLineIcon">{ImageLineIcon}</IconItem>
        <IconItem name="DocLineIcon">{DocLineIcon}</IconItem>
        <IconItem name="BookLineIcon">{BookLineIcon}</IconItem>
        <IconItem name="GitLineIcon">{GitLineIcon}</IconItem>
        <IconItem name="VideoLineIcon">{VideoLineIcon}</IconItem>
        <IconItem name="MusicLineIcon">{MusicLineIcon}</IconItem>
        <IconItem name="SpeakerLineIcon">{SpeakerLineIcon}</IconItem>
        <IconItem name="TargetLineIcon">{TargetLineIcon}</IconItem>
        <IconItem name="SparkleLineIcon">{SparkleLineIcon}</IconItem>
        <IconItem name="ChevronRightLineIcon">{ChevronRightLineIcon}</IconItem>
        <IconItem name="ClockLineIcon">{ClockLineIcon}</IconItem>
        <IconItem name="GemLineIcon">{GemLineIcon}</IconItem>
        <IconItem name="CopiesLineIcon">{CopiesLineIcon}</IconItem>
        <IconItem name="ScreenLineIcon">{ScreenLineIcon}</IconItem>
        <IconItem name="SpeakerOffLineIcon">{SpeakerOffLineIcon}</IconItem>
        <IconItem name="CameraLineIcon">{CameraLineIcon}</IconItem>
        <IconItem name="WandLineIcon">{WandLineIcon}</IconItem>
        <IconItem name="RestoreLineIcon">{RestoreLineIcon}</IconItem>
        <IconItem name="TextLinesLineIcon">{TextLinesLineIcon}</IconItem>
        <IconItem name="PictureLineIcon">{PictureLineIcon}</IconItem>
        <IconItem name="NoteLineIcon">{NoteLineIcon}</IconItem>
        <IconItem name="WaveLineIcon">{WaveLineIcon}</IconItem>
        <IconItem name="MinusLineIcon">{MinusLineIcon}</IconItem>
        <IconItem name="BellLineIcon">{BellLineIcon}</IconItem>
        <IconItem name="ExpandLineIcon">{ExpandLineIcon}</IconItem>
        <IconItem name="CollapseLineIcon">{CollapseLineIcon}</IconItem>
        <IconItem name="ShareLineIcon">{ShareLineIcon}</IconItem>
        <IconItem name="CopyLineIcon">{CopyLineIcon}</IconItem>
        <IconItem name="RefreshLineIcon">{RefreshLineIcon}</IconItem>
        <IconItem name="ThumbUpLineIcon">{ThumbUpLineIcon}</IconItem>
        <IconItem name="ThumbDownLineIcon">{ThumbDownLineIcon}</IconItem>
        <IconItem name="ForkLineIcon">{ForkLineIcon}</IconItem>
        <IconItem name="DownloadLineIcon">{DownloadLineIcon}</IconItem>
        <IconItem name="VolumeLineIcon">{VolumeLineIcon}</IconItem>
        <IconItem name="VolumeLowLineIcon">{VolumeLowLineIcon}</IconItem>
        <IconItem name="VolumeMuteLineIcon">{VolumeMuteLineIcon}</IconItem>
        <IconItem name="FullscreenLineIcon">{FullscreenLineIcon}</IconItem>
        <IconItem name="FullscreenExitLineIcon">
          {FullscreenExitLineIcon}
        </IconItem>
        <IconItem name="ReplayLineIcon">{ReplayLineIcon}</IconItem>
        <IconItem name="Rewind10LineIcon">{Rewind10LineIcon}</IconItem>
        <IconItem name="Forward10LineIcon">{Forward10LineIcon}</IconItem>
      </div>
    </div>
  </IconProvider>
);
