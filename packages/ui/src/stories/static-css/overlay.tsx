import React, { useLayoutEffect } from 'react';
import { styled } from 'styled-components';
import { Globals } from '@react-spring/web';
import { Backdrop } from '@/ui/components/backdrop';
import { Drawer } from '@/ui/components/drawer';
import { Modal, ModalWindow, ModalWindowlProps } from '@/ui/components/modal';
import { Portal, PortalElement } from '@/ui/components/portal';
import { Typography } from '@/ui/components/typography';

// Portal, Backdrop, Modal, ModalWindow and Drawer open, in every variant,
// with the overrides apps write with styled() and the close buttons in
// their interactive states: the visual regression check of their migration
// to SCSS modules (see docs/scss-modules.md).

// The open animations of react-spring (Backdrop, ModalWindow) end at once,
// so that the screenshots of two builds show the same frame. Only the
// stories of this matrix load this module.
Globals.assign({ skipAnimation: true });

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  width: 100%;
  box-sizing: border-box;
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 12px;
`;

const Cell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  max-width: 520px;
`;

const Label = styled.code`
  color: #888;
  font-size: 11px;
`;

// The containing block of the fixed overlays inside: a transform makes an
// element the containing block of its fixed descendants.
const Stage = styled.div`
  position: relative;
  width: 320px;
  height: 200px;
  overflow: hidden;
  transform: translateZ(0);
  border: 1px dashed #555;
`;

const Cards = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 8px;
  padding: 8px;
`;

const Card = styled.div`
  padding: 12px;
  border-radius: 12px;
  background: #3a6df0;
  color: #fff;
  font-size: 13px;
  line-height: 18px;
`;

const Images = styled.div`
  width: 100%;
  height: 72px;
  background: linear-gradient(90deg, #3a6df0, #ff8800);
`;

const OverriddenBackdrop = styled(Backdrop)`
  background: rgba(255, 136, 0, 0.35);
  align-items: flex-end;
`;

const OverriddenWindow = styled(ModalWindow)`
  max-width: 360px;
  border-color: #ff8800;
  border-radius: 4px;
`;

const RightPortalElement = styled(PortalElement)`
  left: auto;
  right: 0;
`;

const PortalTag = styled.span`
  display: inline-block;
  padding: 4px 8px;
  background: #ff8800;
  color: #000;
  font-size: 12px;
`;

const Background: React.FC<{ count?: number }> = ({ count = 12 }) => (
  <Cards>
    {Array.from({ length: count }, (_, index) => (
      <Card key={index}>
        Карточка {index + 1}: текст под затемнением, размытый на десктопе
      </Card>
    ))}
  </Cards>
);

const Text: React.FC = () => (
  <Typography>
    Текст окна в две строки: так видно отступы тела окна, кнопку закрытия и
    заголовок над ним.
  </Typography>
);

const Lines: React.FC<{ count: number }> = ({ count }) => (
  <div>
    {Array.from({ length: count }, (_, index) => (
      <Typography
        key={index}
        component="p"
      >
        Строка {index + 1}
      </Typography>
    ))}
  </div>
);

/**
 * Sets `data-vr-state` on `<body>` for the overlays rendered into it by a
 * portal: the screenshot script forces the states on `target` inside it.
 */
const BodyStates: React.FC<{ state: string; target: string }> = ({
  state,
  target,
}) => {
  useLayoutEffect(() => {
    document.body.setAttribute('data-vr-state', state);
    document.body.setAttribute('data-vr-target', target);

    return () => {
      document.body.removeAttribute('data-vr-state');
      document.body.removeAttribute('data-vr-target');
    };
  }, [state, target]);

  return null;
};

export const PortalMatrix: React.FC = () => (
  <Page>
    <Row>
      <Cell>
        <Label>PortalElement; the Portal below renders into it</Label>
        <Stage>
          <Background count={4} />
          <PortalElement />
        </Stage>
      </Cell>
      <Cell>
        <Label>styled(PortalElement) left: auto; right: 0</Label>
        <Stage>
          <Background count={4} />
          <RightPortalElement>
            <PortalTag>child of the element</PortalTag>
          </RightPortalElement>
        </Stage>
      </Cell>
      <Cell>
        <Label>PortalElement style, className</Label>
        <Stage>
          <Background count={4} />
          <PortalElement
            className="custom"
            style={{ top: 'auto', bottom: 0 }}
          >
            <PortalTag>bottom</PortalTag>
          </PortalElement>
        </Stage>
      </Cell>
    </Row>
    <Portal>
      <PortalTag>in the first portal element</PortalTag>
    </Portal>
    <Portal element={null}>
      <PortalTag>never rendered</PortalTag>
    </Portal>
  </Page>
);

const backdropStates = ['hover', 'active'];

export const BackdropMatrix: React.FC = () => (
  <Page>
    <Row>
      <Cell>
        <Label>open</Label>
        <Stage>
          <Background />
          <Backdrop open />
        </Stage>
      </Cell>
      <Cell>
        <Label>open, children</Label>
        <Stage>
          <Background />
          <Backdrop open>
            <Card>Содержимое над затемнением</Card>
          </Backdrop>
        </Stage>
      </Cell>
      <Cell>
        <Label>open=false</Label>
        <Stage>
          <Background />
          <Backdrop open={false} />
        </Stage>
      </Cell>
      <Cell>
        <Label>style, className</Label>
        <Stage>
          <Background />
          <Backdrop
            open
            className="custom"
            style={{ justifyContent: 'flex-start', alignItems: 'flex-start' }}
          >
            <Card>style</Card>
          </Backdrop>
        </Stage>
      </Cell>
      <Cell>
        <Label>styled(Backdrop)</Label>
        <Stage>
          <Background />
          <OverriddenBackdrop open>
            <Card>override</Card>
          </OverriddenBackdrop>
        </Stage>
      </Cell>
      {backdropStates.map((state) => (
        <Cell key={state}>
          <Label>{state}</Label>
          <Stage>
            <Background />
            <Backdrop
              open
              data-vr-state={state}
            >
              <Card>{state}</Card>
            </Backdrop>
          </Stage>
        </Cell>
      ))}
    </Row>
  </Page>
);

interface WindowVariant {
  label: string;
  props: Omit<ModalWindowlProps, 'open'>;
  overridden?: boolean;
}

const windowVariants: WindowVariant[] = [
  { label: 'title', props: { title: 'Заголовок окна', children: <Text /> } },
  {
    label: 'title node, hideCloseButton',
    props: {
      title: <Typography variant="body-l-semibold">Заголовок-узел</Typography>,
      hideCloseButton: true,
      children: <Text />,
    },
  },
  { label: 'no title', props: { children: <Text /> } },
  {
    label: 'images',
    props: { title: 'С картинкой', images: <Images />, children: <Text /> },
  },
  {
    label: 'long title',
    props: {
      title:
        'Очень длинный заголовок окна, который переносится на вторую строку',
      children: <Text />,
    },
  },
  {
    label: 'scrollbar',
    props: {
      title: 'Прокрутка',
      scrollbar: true,
      children: <Lines count={40} />,
    },
  },
  {
    label: 'styled(ModalWindow)',
    props: { title: 'Перекрытие', children: <Text /> },
    overridden: true,
  },
];

const closeButtonStates = ['hover', 'focus-visible', 'active'];

export const ModalWindowMatrix: React.FC = () => (
  <Page>
    <Row>
      {windowVariants.map(({ label, props, overridden }) => {
        const Window = overridden ? OverriddenWindow : ModalWindow;

        return (
          <Cell key={label}>
            <Label>{label}</Label>
            <Window
              {...props}
              open
            />
          </Cell>
        );
      })}
      {closeButtonStates.map((state) => (
        <Cell
          key={state}
          data-vr-state={state}
          data-vr-target="button"
        >
          <Label>close button {state}</Label>
          <ModalWindow
            open
            title="Заголовок окна"
          >
            <Text />
          </ModalWindow>
        </Cell>
      ))}
    </Row>
  </Page>
);

export const ModalOpen: React.FC = () => (
  <>
    <Background count={24} />
    <Modal
      open
      title="Заголовок окна"
    >
      <Text />
    </Modal>
  </>
);

export const ModalScroll: React.FC = () => (
  <>
    <Background count={24} />
    <Modal
      open
      scrollModal
      title="Окно выше экрана"
    >
      <Lines count={60} />
    </Modal>
  </>
);

export const ModalScrollShort: React.FC = () => (
  <>
    <Background count={24} />
    <Modal
      open
      scrollModal
      title="Короткое окно с прокруткой страницы"
    >
      <Text />
    </Modal>
  </>
);

export const ModalScrollbarWindow: React.FC = () => (
  <>
    <Background count={24} />
    <Modal
      open
      scrollbar
      title="Прокрутка внутри окна"
    >
      <Lines count={60} />
    </Modal>
  </>
);

export const ModalNoBackdrop: React.FC = () => (
  <>
    <Background count={24} />
    <Modal
      open
      hasBackdrop={false}
      hideCloseButton
      images={<Images />}
      title={<Typography variant="body-l-semibold">Без затемнения</Typography>}
    >
      <Text />
    </Modal>
  </>
);

export const DrawerOpen: React.FC = () => (
  <>
    <Background count={24} />
    <Drawer
      open
      title="Заголовок панели"
    >
      <Lines count={60} />
    </Drawer>
  </>
);

export const DrawerNoTitle: React.FC = () => (
  <>
    <Background count={24} />
    <Drawer open>
      <Text />
    </Drawer>
  </>
);

export const DrawerCloseButtonStates: React.FC<{ state: string }> = ({
  state,
}) => (
  <>
    <BodyStates
      state={state}
      target="[role='dialog'] button"
    />
    <Background count={24} />
    <Drawer
      open
      title={`Кнопка закрытия: ${state}`}
    >
      <Text />
    </Drawer>
  </>
);
