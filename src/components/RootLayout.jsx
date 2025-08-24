import { Page } from "@shopify/polaris";
import { Outlet } from "react-router-dom";

function RootLayout() {
  return (
    <div className="relative bg-gradient-to-r from-slate-200 to-slate-50 min-h-full overflow-hidden">
      <Page>
        <div className="flex flex-col gap-5 ">
          <Outlet />
        </div>
      </Page>
    </div>
  );
}

export default RootLayout;
