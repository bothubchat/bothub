import React from 'react';
import {
  AIIcon,
  CheckSmallIcon,
  ClaudeIcon,
  CopyIcon,
  DeleteChatIcon,
  EnterIcon,
  Gpt4Icon,
  MjWhiteIcon,
  StarsGradientIcon,
} from '@/ui/icons';
import { IconProvider } from '@/ui/components/icon';
import { Avatar, AvatarVariant } from '@/ui/components/avatar';
import { Image } from '@/ui/components/image';
import { Skeleton } from '@/ui/components/skeleton';
import { part } from '@/ui/utils/part';
import { Page, CenteredRow as Row, RowLabel as Label } from './page';
import styles from './media.module.scss';

// Every variant of Icon, Avatar and Image and the overrides apps write.

// Icons don't shrink in a flex row narrower than they are.
const Narrow = part('div')({ className: styles.narrow });

// A positioned container for the absolutely positioned lazy image.
const Frame = part('div')({ className: styles.frame });

// Deterministic images: an SVG data URI per color and intrinsic size.
const createImage = (color: string, width = 160, height = 90): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="${color}"/><circle cx="${width / 2}" cy="${height / 2}" r="${Math.min(width, height) / 4}" fill="#fff"/></svg>`,
  )}`;

const red = createImage('#d33');
const green = createImage('#3a3', 120, 120);
const blue = createImage('#33d', 200, 100);
// Never loads (404): the skeleton stays.
const missing = '/static-css-missing-image.png';

const iconSizes = [undefined, 12, 16, 24, 32, 48];

const OverriddenIcon = part(CopyIcon)({ className: styles['overridden-icon'] });

const IconParent = part('div')({ className: styles['icon-parent'] });

export const IconMatrix: React.FC = () => (
  <Page>
    {iconSizes.map((size) => (
      <Row key={size ?? 'default'}>
        <Label>size {size ?? 'default'}</Label>
        <CopyIcon size={size} />
        <CheckSmallIcon size={size} />
        <DeleteChatIcon size={size} />
        <AIIcon size={size} />
        <Gpt4Icon size={size} />
        <EnterIcon size={size} />
        <StarsGradientIcon size={size} />
        <ClaudeIcon size={size} />
      </Row>
    ))}
    <Row>
      <Label>fill</Label>
      <CopyIcon fill="#ff0000" />
      <CheckSmallIcon fill="#00ff00" />
      <CheckSmallIcon fill="none" />
      <DeleteChatIcon fill="#3399ff" />
      <CheckSmallIcon fill="var(--bothub-colors-accent-primary)" />
      <CopyIcon defaultColor="#ff00ff" />
    </Row>
    <Row>
      <Label>IconProvider</Label>
      <IconProvider
        size={28}
        fill="#ffcc00"
        stroke="#00ccff"
      >
        <CopyIcon />
        <CheckSmallIcon />
        <DeleteChatIcon />
        <AIIcon size={12} />
        <CheckSmallIcon fill="#ff0000" />
      </IconProvider>
    </Row>
    <Row>
      <Label>props</Label>
      <CopyIcon enableTooltip />
      <CopyIcon
        className="custom"
        style={{ width: 40, height: 20, background: '#333' }}
      />
      <CopyIcon style={{ opacity: 0.5 }} />
      <CheckSmallIcon viewBox="0 0 9 9" />
    </Row>
    <Row>
      <Label>flex-shrink</Label>
      <Narrow>
        <CopyIcon size={24} />
        <CopyIcon size={24} />
        <CopyIcon size={24} />
        <CopyIcon size={24} />
      </Narrow>
    </Row>
    <Row>
      <Label>overrides</Label>
      <OverriddenIcon />
      <OverriddenIcon size={12} />
      <IconParent>
        <CopyIcon />
        <AIIcon size={48} />
      </IconParent>
    </Row>
  </Page>
);

const avatarVariants: AvatarVariant[] = ['user', 'default', 'bot'];

const avatarSizes = [24, 40, 64];

const OverriddenAvatar = part(Avatar)({
  className: styles['overridden-avatar'],
});

const RingAvatar = part(Avatar)({ className: styles['ring-avatar'] });

export const AvatarMatrix: React.FC = () => (
  <Page>
    {avatarVariants.map((variant) =>
      avatarSizes.map((size) => (
        <Row key={`${variant}-${size}`}>
          <Label>
            {variant} {size}
          </Label>
          <Avatar
            variant={variant}
            size={size}
            src={red}
            alt="image"
          />
          <Avatar
            variant={variant}
            size={size}
          />
          <Avatar
            variant={variant}
            size={size}
          >
            <Gpt4Icon />
          </Avatar>
          <Avatar
            variant={variant}
            size={size}
          >
            <MjWhiteIcon />
          </Avatar>
          <Avatar
            variant={variant}
            size={size}
          >
            <Skeleton />
          </Avatar>
          <Avatar
            variant={variant}
            size={size}
            src={green}
          >
            <Skeleton />
          </Avatar>
          <Avatar
            variant={variant}
            size={size}
            src={blue}
          >
            <ClaudeIcon />
          </Avatar>
        </Row>
      )),
    )}
    <Row>
      <Label>props</Label>
      <Avatar
        src={blue}
        className="custom"
        style={{ outline: '2px solid #00ccff' }}
      />
      <Avatar style={{ opacity: 0.5 }} />
      <Avatar size={7} />
      <Avatar size={1} />
    </Row>
    <Row>
      <Label>overrides</Label>
      <OverriddenAvatar src={red} />
      <OverriddenAvatar />
      <OverriddenAvatar>
        <Gpt4Icon />
      </OverriddenAvatar>
      <RingAvatar src={green} />
      <RingAvatar />
    </Row>
  </Page>
);

const OverriddenImage = part(Image)({ className: styles['overridden-image'] });

// Like the previews of ImageFullScreen: `width: auto` loses to the skeleton
// size.
const PreviewImage = part(Image)({
  width: 64,
  height: 64,
  loading: 'skeleton',
  className: styles['preview-image'],
});

// Like the Next.js app: the images inside an element.
const ImageSection = part('div')({ className: styles['image-section'] });

const FlexImage = part(Image)({ className: styles['flex-image'] });

export const ImageMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>src</Label>
      <Image src={red} />
      <Image
        src={red}
        width={80}
        height={45}
        alt="red"
      />
      <Image
        src={green}
        width="60px"
        height="2rem"
      />
      <Image
        src={blue}
        width="50%"
      />
      <Image
        src={blue}
        height={30}
      />
      <Image
        src={green}
        width="calc(20px + 2rem)"
      />
    </Row>
    <Row>
      <Label>skeleton</Label>
      <Image
        src={red}
        loading="skeleton"
        width={80}
        height={45}
      />
      <Image
        src={missing}
        loading="skeleton"
        width={80}
        height={45}
      />
      <Image
        src={missing}
        loading="skeleton"
        width="5rem"
        height="30"
      />
      <Image
        src={missing}
        loading="skeleton"
      />
      <Frame>
        <Image
          src={missing}
          loading="skeleton"
          lazy
          width={120}
          height={60}
        />
      </Frame>
      <Frame>
        <Image
          src={red}
          loading="skeleton"
          lazy
          width={120}
          height={60}
        />
      </Frame>
    </Row>
    <Row>
      <Label>picture</Label>
      <Image src={{ mobile: red, tablet: green, desktop: blue }} />
      <Image
        src={{
          mobile: { src: red, width: 40, height: 40 },
          tablet: { src: green, width: 80, height: 80 },
          desktop: { src: blue, width: 120, height: 60 },
        }}
      />
      <Image src={{ mobile: red, tablet: green }} />
      <Image src={{ mobile: green }} />
      <Image
        src={{ mobile: missing, desktop: { src: missing, width: 90 } }}
        loading="skeleton"
        width={90}
        height={50}
      />
      <Image
        src={{ mobile: red, desktop: blue }}
        loading="skeleton"
      />
    </Row>
    <Row>
      <Label>props</Label>
      <Image
        src={red}
        width={80}
        className="custom"
        style={{ outline: '2px solid #00ccff', opacity: 0.6 }}
      />
      <Image
        src={{ desktop: blue, mobile: red }}
        style={{ outline: '2px solid #00ccff' }}
      />
      <Image
        src={red}
        lazy
        width={60}
      />
    </Row>
    <Row>
      <Label>overrides</Label>
      <OverriddenImage
        src={red}
        width={60}
        height={60}
      />
      <OverriddenImage
        src={missing}
        width={60}
        height={60}
        loading="skeleton"
      />
      <PreviewImage src={green} />
      <PreviewImage src={missing} />
      <ImageSection>
        <Image
          src={blue}
          width={60}
        />
        <Image src={{ desktop: green, mobile: red }} />
      </ImageSection>
      <FlexImage src={{ desktop: blue, mobile: red }} />
      <FlexImage
        src={{ desktop: missing, mobile: missing }}
        loading="skeleton"
      />
    </Row>
  </Page>
);
