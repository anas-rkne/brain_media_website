import ProcessBoard from '@/components/process/ProcessBoard';
import ProcessList from '@/components/process/ProcessList';

export default function Section09() {
  return (
    <section className="relative px-4 pt-20 pb-16 md:px-8 md:pt-28 lg:px-0 lg:pt-[156px] lg:pb-[57px]">
      <span
        aria-hidden="true"
        style={{ top: '100%' }}
        className="pointer-events-none absolute left-1/2 w-(--vw) -translate-x-1/2 border-t  border-border"
      />
      <div className="max-lg:hidden">
        <span
          aria-hidden="true"
          className="pointer-events-none block size-6 absolute top-[308px] left-[179px]"
        >
          <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-dark-10" />
          <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-dark-10" />
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none block size-6 absolute top-[878px] left-[1237px]"
        >
          <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-dark-10" />
          <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-dark-10" />
        </span>
      </div>

      <div className="flex flex-col gap-6 lg:mx-auto lg:w-[1198px] lg:flex-row lg:items-start lg:justify-between lg:gap-16">
        <h2
          className="font-display text-[32px] leading-[38px] font-semibold text-dark-950 md:text-[40px] md:leading-12 lg:w-[470px]"
          data-reveal="lines"
        >
          <span data-w="" className="text-dark-30">
            {'A'}
          </span>{' '}
          <span data-w="" className="text-dark-30">
            {'clear'}
          </span>{' '}
          <span data-w="" className="text-dark-30">
            {'process'}
          </span>{' '}
          <span data-w="">{'for'}</span> <span data-w="">{'complex'}</span>{' '}
          <span data-w="">{'products.'}</span>{' '}
        </h2>
        <p
          data-reveal="up"
          className="text-base leading-6 text-dark-30 lg:w-[470px]"
        >
          {
            'Products, brands and digital systems designed to solve real problems and prepare our clients for their next stage of growth.'
          }
        </p>
      </div>

      <ProcessList />
      <ProcessBoard />
    </section>
  );
}
