import React from 'react';
import { styled } from 'styled-components';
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
import { IconProvider, IconStyled } from '@/ui/components/icon';
import { Avatar, AvatarVariant } from '@/ui/components/avatar';
import {
  Image,
  ImageImg,
  ImagePicture,
  ImageSkeleton,
  ImageSource,
} from '@/ui/components/image';
import { Skeleton } from '@/ui/components/skeleton';

// Every variant of Icon, Avatar and Image and the overrides consumers write
// with styled(): the visual regression check of their migration to SCSS
// modules (see docs/scss-modules.md).

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  width: 100%;
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
`;

const Label = styled.code`
  color: #888;
  font-size: 11px;
  min-width: 160px;
`;

// Icons don't shrink in a flex row narrower than they are.
const Narrow = styled.div`
  display: flex;
  width: 60px;
  gap: 4px;
  overflow: hidden;
  border: 1px dashed #555;
`;

// A positioned container for the absolutely positioned lazy image.
const Frame = styled.div`
  position: relative;
  width: 200px;
  height: 120px;
  border: 1px dashed #555;
`;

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

const OverriddenIcon = styled(CopyIcon)`
  width: 30px;
  height: 30px;
  color: #ff8800;
`;

const IconParent = styled.div`
  display: flex;
  gap: 8px;

  & svg {
    width: 36px;
    height: 20px;
  }
`;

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
      <IconStyled
        width={24}
        height={24}
        viewBox="0 0 18 18"
      >
        <circle
          cx="9"
          cy="9"
          r="8"
          fill="#ff8800"
        />
      </IconStyled>
      <IconStyled
        width="2em"
        height={12}
        viewBox="0 0 18 18"
        preserveAspectRatio="none"
      >
        <circle
          cx="9"
          cy="9"
          r="8"
          fill="#00ff88"
        />
      </IconStyled>
    </Row>
  </Page>
);

const avatarVariants: AvatarVariant[] = ['user', 'default', 'bot'];

const avatarSizes = [24, 40, 64];

const OverriddenAvatar = styled(Avatar)`
  border-radius: 8px;
`;

const RingAvatar = styled(Avatar)`
  position: relative;
  width: 56px;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    border: 2px solid #ff8800;
  }
`;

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

const OverriddenImage = styled(Image)`
  border-radius: 12px;
  width: 100px;
`;

// Like ImageFullScreenPreviewImage: `width: auto` loses to the skeleton size.
const PreviewImage = styled(Image).attrs({
  width: 64,
  height: 64,
  loading: 'skeleton',
})`
  display: inline-flex;
  width: auto;
  border-radius: 10px;
  object-fit: cover;
`;

// Like the Next.js app: `${ImageImg}` in a styled component.
const ImageSection = styled.div`
  display: flex;
  gap: 8px;

  ${ImageImg} {
    border-radius: 16px;
    width: 140px;
  }
`;

const FlexImage = styled(Image)`
  display: flex;
  border: 2px solid #ff8800;
`;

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
    <Row>
      <Label>legacy parts</Label>
      <ImageImg
        src={red}
        $hidden={false}
        width={50}
        height={30}
      />
      <ImageImg
        src={red}
        $hidden
        width={50}
      />
      <ImagePicture $hidden={false}>
        <ImageSource
          srcSet={green}
          media="(max-width: 900px)"
        />
        <ImageImg
          src={blue}
          $hidden={false}
          width="70px"
        />
      </ImagePicture>
      <ImagePicture $hidden>
        <ImageImg
          src={blue}
          $hidden={false}
        />
      </ImagePicture>
      <ImageSkeleton
        $width={70}
        $height={20}
        width={30}
        height={30}
      />
      <ImageSkeleton
        $width="3rem"
        width="3rem"
        height={10}
      />
    </Row>
  </Page>
);
