#!/usr/bin/env python3
from selenium.webdriver import Remote, ChromeOptions as Options
from selenium.webdriver.chromium.remote_connection import ChromiumRemoteConnection as Connection

AUTH = 'brd-customer-hl_6967b7fd-zone-scraping_browser1:uz0vy0sih2ez'
CDP_URL = f'wss://{AUTH}@brd.superproxy.io:9222'
TARGET_URL = "https://www.naukri.com/companies-hiring-in-india?src=gnbCompanies_homepage_srch"


def main():
    print('Connecting to Browser...')

    server_addr = f'https://{AUTH}@brd.superproxy.io:9515'
    connection = Connection(server_addr, 'goog', 'chrome')
    driver = Remote(connection, options=Options())
    
    def cdp(cmd, params={}):
        return driver.execute('executeCdpCommand', {
            'cmd': cmd,
            'params': params,
        })['value']
    
    try:
        # Get debugging URL
        frame_tree = cdp('Page.getFrameTree')
        frame_id = frame_tree['frameTree']['frame']['id']
        inspect_result = cdp('Page.inspect', {'frameId': frame_id})
        print(f"Debug URL: {inspect_result['url']}")
        
        # Navigate to target
        driver.get(TARGET_URL)

        print(driver.page_source)
        driver.save_screenshot('screenshot.png')
        print('Navigation complete!')
    finally:
        driver.quit()

if __name__ == '__main__':
    try:
        main()
    except Exception as e:
        print(f'Error: {e}')